/**
 * @fileoverview Standalone Database Seeder CLI Runner
 * @description Run via: pnpm run db:seed
 */

import { Pool } from 'pg';
import * as dotenv from 'dotenv';
import { DatabaseSeederService } from '../src/infrastructure/database/database-seeder.service';

dotenv.config();

async function main() {
  const databaseUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/enterprise_core?sslmode=disable';
  console.log(`[CLI] Connecting to PostgreSQL at: ${databaseUrl.replace(/:[^:@]+@/, ':***@')}`);

  const pool = new Pool({ connectionString: databaseUrl, connectionTimeoutMillis: 5000 });
  const seeder = new DatabaseSeederService();

  try {
    await seeder.seed(pool);
    console.log('[CLI] Baseline database seeding completed successfully.');
  } catch (err) {
    console.error('[CLI] Seeding failed:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();
