/**
 * @fileoverview Standalone Database Migrations CLI Runner
 * @description Run via: pnpm run db:migrate
 */

import { Pool } from 'pg';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { MigrationRunnerService } from '../src/infrastructure/database/migration-runner.service';

dotenv.config();

async function main() {
  const databaseUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/enterprise_core?sslmode=disable';
  console.log(`[CLI] Connecting to PostgreSQL at: ${databaseUrl.replace(/:[^:@]+@/, ':***@')}`);

  const pool = new Pool({ connectionString: databaseUrl, connectionTimeoutMillis: 5000 });
  const runner = new MigrationRunnerService();
  const migrationsDir = path.join(__dirname, '../src/infrastructure/database/migrations');

  try {
    const applied = await runner.runMigrations(pool, migrationsDir);
    console.log(`[CLI] Successfully executed ${applied.length} migration(s).`);

    const status = await runner.getStatus(pool, migrationsDir);
    console.table(status);
  } catch (err) {
    console.error(`[CLI] Migration execution failed:`, err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();
