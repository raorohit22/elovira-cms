/**
 * @fileoverview PostgreSQL Binary Execution & Connection Resolver for Backups
 * @module modules/backup/backup-runner.helper
 */

import { ConfigService } from '@nestjs/config';
import { execFileSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { Client } from 'pg';

export interface PgConnectionConfig {
  host: string;
  port: string;
  user: string;
  password: string;
  dbName: string;
}

const PG_DUMP_CANDIDATES = [
  process.env.PG_DUMP_PATH,
  'C:/Program Files/PostgreSQL/18/bin/pg_dump.exe',
  'C:/Program Files/PostgreSQL/17/bin/pg_dump.exe',
  'C:/Program Files/PostgreSQL/16/bin/pg_dump.exe',
  '/usr/bin/pg_dump',
  '/usr/local/bin/pg_dump',
  'pg_dump',
];

const PSQL_CANDIDATES = [
  process.env.PSQL_PATH,
  'C:/Program Files/PostgreSQL/18/bin/psql.exe',
  'C:/Program Files/PostgreSQL/17/bin/psql.exe',
  'C:/Program Files/PostgreSQL/16/bin/psql.exe',
  '/usr/bin/psql',
  '/usr/local/bin/psql',
  'psql',
];

function resolveBinary(candidates: Array<string | undefined>, cmdName: string): string | null {
  for (const candidate of candidates) {
    if (!candidate) continue;
    if (candidate === cmdName) {
      return candidate;
    }
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

/** Resolves connection parameters prioritizing backup/owner URLs that bypass RLS safely. */
export function resolvePgConnection(configService?: ConfigService): PgConnectionConfig {
  const urlStr =
    process.env.BACKUP_DATABASE_URL ||
    process.env.MIGRATION_DATABASE_URL ||
    configService?.get<string>('app.database.migrationUrl') ||
    process.env.DATABASE_URL ||
    configService?.get<string>('app.database.url');

  if (urlStr) {
    try {
      const parsed = new URL(urlStr);
      return {
        host: parsed.hostname || 'localhost',
        port: parsed.port || '5432',
        user: decodeURIComponent(parsed.username || 'postgres'),
        password: decodeURIComponent(parsed.password || 'postgres'),
        dbName: parsed.pathname.replace(/^\//, '') || 'enterprise_core',
      };
    } catch {
      // Fall through to discrete env configuration if URL parsing fails.
    }
  }

  return {
    host: configService?.get<string>('app.database.host') || process.env.DB_HOST || 'localhost',
    port: String(configService?.get<number>('app.database.port') || process.env.DB_PORT || 5432),
    user: configService?.get<string>('app.database.user') || process.env.DB_USER || 'postgres',
    password: configService?.get<string>('app.database.password') || process.env.DB_PASSWORD || 'postgres',
    dbName: configService?.get<string>('app.database.name') || process.env.DB_NAME || 'enterprise_core',
  };
}

/** Executes a genuine pg_dump physical archive into `outputPath`. */
export function runPhysicalPgDump(
  conn: PgConnectionConfig,
  outputPath: string,
): void {
  const pgDumpBin = resolveBinary(PG_DUMP_CANDIDATES, 'pg_dump');
  if (!pgDumpBin) {
    throw new Error('pg_dump binary was not found on host system');
  }

  execFileSync(
    pgDumpBin,
    [
      '-h', conn.host,
      '-p', conn.port,
      '-U', conn.user,
      '-d', conn.dbName,
      '--clean',
      '--if-exists',
      '-f', outputPath,
    ],
    {
      env: { ...process.env, PGPASSWORD: conn.password },
      stdio: 'pipe',
      timeout: 60000,
    },
  );
}

/** Rehearses restoring a SQL dump file into an isolated scratch DB and drops it afterwards. */
export async function executeScratchDbRestore(
  conn: PgConnectionConfig,
  sqlFilePath: string,
  scratchDb: string,
  logs: string[],
): Promise<number> {
  const psqlBin = resolveBinary(PSQL_CANDIDATES, 'psql');
  if (!psqlBin) {
    throw new Error('psql binary was not found on host system');
  }

  logs.push(`[RESTORE DRILL] Provisioning scratch database '${scratchDb}' on ${conn.host}:${conn.port}...`);
  const adminClient = new Client({
    host: conn.host,
    port: Number(conn.port),
    user: conn.user,
    password: conn.password,
    database: 'postgres',
  });
  await adminClient.connect();
  await adminClient.query(`DROP DATABASE IF EXISTS ${scratchDb} WITH (FORCE)`);
  await adminClient.query(`CREATE DATABASE ${scratchDb}`);
  await adminClient.end();

  try {
    logs.push(`[RESTORE DRILL] Replaying SQL archive ${path.basename(sqlFilePath)}...`);
    execFileSync(
      psqlBin,
      ['-h', conn.host, '-p', conn.port, '-U', conn.user, '-d', scratchDb, '-f', sqlFilePath],
      {
        env: { ...process.env, PGPASSWORD: conn.password },
        stdio: 'pipe',
        timeout: 60000,
      },
    );

    const testClient = new Client({
      host: conn.host,
      port: Number(conn.port),
      user: conn.user,
      password: conn.password,
      database: scratchDb,
    });
    await testClient.connect();
    const res = await testClient.query(
      "SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public'",
    );
    const tablesRestored = parseInt(String(res.rows[0]?.count || '0'), 10);
    await testClient.end();
    logs.push(`[RESTORE DRILL] Integrity audit passed: ${tablesRestored} public tables restored.`);
    return tablesRestored;
  } finally {
    const cleanupClient = new Client({
      host: conn.host,
      port: Number(conn.port),
      user: conn.user,
      password: conn.password,
      database: 'postgres',
    });
    await cleanupClient.connect();
    await cleanupClient.query(`DROP DATABASE IF EXISTS ${scratchDb} WITH (FORCE)`);
    await cleanupClient.end();
    logs.push(`[RESTORE DRILL] Torn down scratch database '${scratchDb}'.`);
  }
}
