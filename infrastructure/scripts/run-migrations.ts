/**
 * @fileoverview Standalone PostgreSQL Database Migrations CLI Runner
 * @description
 * Scans SQL migration files, calculates SHA-256 checksums,
 * maintains the immutable `__schema_migrations` audit table,
 * and executes migrations within atomic database transaction boundaries.
 *
 * Usage: pnpm run db:migrate
 */

import { Pool, PoolClient } from 'pg';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import * as dotenv from 'dotenv';

dotenv.config();

export interface MigrationRecord {
  version: string;
  name: string;
  checksum: string;
  executedAt?: Date;
}

/**
 * Canonical execution order for schema migrations without numeric prefixes.
 * Files not explicitly listed will execute afterwards in alphabetical order.
 */
const MIGRATION_ORDER: string[] = ['core_platform_schema.sql', 'cms_clinical_schema.sql'];

class MigrationRunner {
  private computeChecksum(content: string): string {
    return crypto.createHash('sha256').update(content.trim()).digest('hex');
  }

  async ensureMigrationTable(client: PoolClient): Promise<void> {
    await client.query(`
      CREATE TABLE IF NOT EXISTS __schema_migrations (
        version VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        checksum VARCHAR(64) NOT NULL,
        executed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);
  }

  async runMigrations(pool: Pool, migrationsDir: string): Promise<string[]> {
    if (!fs.existsSync(migrationsDir)) {
      throw new Error(`Migrations directory does not exist at: ${migrationsDir}`);
    }

    const client = await pool.connect();
    const appliedMigrations: string[] = [];

    try {
      await this.ensureMigrationTable(client);

      // Fetch already applied migrations
      const { rows } = await client.query<{ version: string; checksum: string }>(
        'SELECT version, checksum FROM __schema_migrations ORDER BY version ASC;',
      );
      const appliedMap = new Map(rows.map((r) => [r.version, r.checksum]));

      // Read and sort SQL migration files according to explicit dependency order
      const orderMap = new Map(MIGRATION_ORDER.map((name, index) => [name, index]));
      const files = fs
        .readdirSync(migrationsDir)
        .filter((file) => file.endsWith('.sql'))
        .sort((a, b) => {
          const idxA = orderMap.has(a) ? orderMap.get(a)! : 1000;
          const idxB = orderMap.has(b) ? orderMap.get(b)! : 1000;
          if (idxA !== idxB) return idxA - idxB;
          return a.localeCompare(b);
        });

      for (const file of files) {
        const version = file.replace(/\.sql$/i, '');
        const filePath = path.join(migrationsDir, file);
        const sql = fs.readFileSync(filePath, 'utf-8');
        const checksum = this.computeChecksum(sql);

        if (appliedMap.has(version)) {
          const existingChecksum = appliedMap.get(version);
          if (existingChecksum !== checksum) {
            console.warn(
              `[WARN] Migration '${file}' checksum mismatch! Database: ${existingChecksum}, File: ${checksum}`,
            );
          }
          continue;
        }

        console.log(`[MIGRATE] Applying migration: ${file}...`);

        await client.query('BEGIN');
        try {
          await client.query(sql);
          await client.query(
            `INSERT INTO __schema_migrations (version, name, checksum, executed_at) VALUES ($1, $2, $3, NOW());`,
            [version, file, checksum],
          );
          await client.query('COMMIT');
          appliedMigrations.push(file);
          console.log(`[MIGRATE] Successfully applied: ${file}`);
        } catch (error) {
          await client.query('ROLLBACK');
          console.error(`[MIGRATE] Error in '${file}'. Rolled back transaction.`, error);
          throw error;
        }
      }

      return appliedMigrations;
    } finally {
      client.release();
    }
  }

  async getStatus(pool: Pool) {
    const client = await pool.connect();
    try {
      await this.ensureMigrationTable(client);
      const { rows } = await client.query(
        'SELECT version, name, checksum, executed_at FROM __schema_migrations ORDER BY version ASC;',
      );
      return rows;
    } finally {
      client.release();
    }
  }
}

async function main() {
  const databaseUrl =
    process.env.DATABASE_URL ||
    'postgresql://postgres:postgres@localhost:5432/elovira_core?sslmode=disable';

  console.log(`[CLI] Connecting to PostgreSQL at: ${databaseUrl.replace(/:[^:@]+@/, ':***@')}`);

  const pool = new Pool({
    connectionString: databaseUrl,
    connectionTimeoutMillis: 5000,
  });

  const runner = new MigrationRunner();
  const migrationsDir = path.join(__dirname, '../database/migrations');

  try {
    const applied = await runner.runMigrations(pool, migrationsDir);
    console.log(`[CLI] Migration run completed. ${applied.length} new migration(s) executed.`);
    const status = await runner.getStatus(pool);
    console.table(status);
  } catch (err) {
    console.error('[CLI] Migration failed:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

if (require.main === module) {
  main();
}
