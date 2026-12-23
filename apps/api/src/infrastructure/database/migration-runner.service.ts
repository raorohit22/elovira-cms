/**
 * @fileoverview Database Migration Runner Service
 * @module infrastructure/database/migration-runner.service
 * @description
 * High-reliability database migration engine:
 * - Orders SQL migration scripts via explicit execution manifest (`migration-order.ts`)
 * - Maintains an immutable audit table `__schema_migrations` with execution timestamps and SHA-256 checksums
 * - Seamlessly maps legacy numbered tracking entries (`001_foo.sql`) to unnumbered names (`foo.sql`)
 * - Executes each pending migration within an atomic transaction boundary
 *
 * @enterprise-standard MNC Enterprise Database Schema Versioning Standard
 */

import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { Pool, PoolClient } from 'pg';
import { normalizeMigrationKey, sortMigrationFiles } from './migration-order';

export interface MigrationStatus {
  file: string;
  applied: boolean;
  executedAt?: Date;
  checksum?: string;
}

interface AppliedMigrationRow {
  version: string;
  executed_at?: Date;
  checksum: string;
}

@Injectable()
export class MigrationRunnerService {
  private readonly logger = new Logger(MigrationRunnerService.name);

  /** Initializes the migrations tracking table if not present. */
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

  /** Computes SHA-256 checksum of SQL content. */
  private computeChecksum(content: string): string {
    return crypto.createHash('sha256').update(content.trim()).digest('hex');
  }

  /** Resolves the migration directory across monorepo dev, standalone build, and container environments. */
  public resolveMigrationsDir(migrationsDir?: string): string {
    const candidates = [
      migrationsDir,
      path.join(__dirname, 'migrations'),
      path.join(__dirname, '../../src/infrastructure/database/migrations'),
      path.join(process.cwd(), 'src/infrastructure/database/migrations'),
      path.join(process.cwd(), 'apps/api/src/infrastructure/database/migrations'),
      path.join(process.cwd(), 'dist/infrastructure/database/migrations'),
      path.join(process.cwd(), 'apps/api/dist/infrastructure/database/migrations'),
    ].filter(Boolean) as string[];

    const found = candidates.find(
      (dir) => fs.existsSync(dir) && fs.readdirSync(dir).some((f) => f.endsWith('.sql')),
    );
    return found || path.join(__dirname, 'migrations');
  }

  private buildAppliedLookup(rows: readonly AppliedMigrationRow[]) {
    const exactMap = new Map<string, AppliedMigrationRow>();
    const normalizedMap = new Map<string, AppliedMigrationRow>();

    for (const row of rows) {
      exactMap.set(row.version, row);
      const normalized = normalizeMigrationKey(row.version);
      if (!normalizedMap.has(normalized) || row.version === normalized) {
        normalizedMap.set(normalized, row);
      }
    }
    return { exactMap, normalizedMap };
  }

  /**
   * Runs all pending migration scripts against a PostgreSQL pool.
   */
  async runMigrations(pool: Pool, migrationsDir?: string): Promise<string[]> {
    const dir = this.resolveMigrationsDir(migrationsDir);
    if (!fs.existsSync(dir)) {
      this.logger.warn(`[MigrationRunner] Migrations directory '${dir}' not found. Skipping.`);
      return [];
    }

    const files = sortMigrationFiles(
      fs.readdirSync(dir).filter((f) => f.endsWith('.sql')),
    );

    const client = await pool.connect();
    const appliedFiles: string[] = [];

    try {
      await client.query('SELECT pg_advisory_lock(84291042)');
      await this.ensureMigrationTable(client);

      const { rows: appliedRows } = await client.query<AppliedMigrationRow>(
        'SELECT version, checksum FROM __schema_migrations',
      );
      const { exactMap, normalizedMap } = this.buildAppliedLookup(appliedRows);

      for (const file of files) {
        const normalizedFile = normalizeMigrationKey(file);
        const existing = exactMap.get(file) || normalizedMap.get(normalizedFile);

        if (existing) {
          if (existing.version !== file && !exactMap.has(file)) {
            await client.query(
              'UPDATE __schema_migrations SET version = $1, name = $1 WHERE version = $2',
              [file, existing.version],
            );
            exactMap.set(file, { ...existing, version: file });
          }
          this.logger.debug(`[MigrationRunner] Migration '${file}' already applied. Skipping.`);
          continue;
        }

        const filePath = path.join(dir, file);
        const rawSql = fs.readFileSync(filePath, 'utf8');
        const sqlContent = rawSql.replace(/^\uFEFF/, '');
        const checksum = this.computeChecksum(sqlContent);

        this.logger.log(`[MigrationRunner] Applying migration '${file}'...`);

        await client.query('BEGIN');
        try {
          await client.query("SET LOCAL app.bypass_rls = 'on';");
          await client.query(sqlContent);

          await client.query(
            'INSERT INTO __schema_migrations (version, name, checksum) VALUES ($1, $2, $3)',
            [file, file, checksum],
          );

          await client.query('COMMIT');
          appliedFiles.push(file);
          this.logger.log(`[MigrationRunner] Successfully applied '${file}'`);
        } catch (error) {
          await client.query('ROLLBACK');
          this.logger.error(`[MigrationRunner] Failed to apply migration '${file}': ${(error as Error).message}`);
          throw error;
        }
      }

      this.logger.log(`[MigrationRunner] Completed. ${appliedFiles.length} new migration(s) applied.`);
      return appliedFiles;
    } finally {
      await client.query('SELECT pg_advisory_unlock(84291042)').catch(() => {});
      client.release();
    }
  }

  /** Returns status of all migration files. */
  async getStatus(pool: Pool, migrationsDir?: string): Promise<MigrationStatus[]> {
    const dir = this.resolveMigrationsDir(migrationsDir);
    if (!fs.existsSync(dir)) return [];

    const files = sortMigrationFiles(
      fs.readdirSync(dir).filter((f) => f.endsWith('.sql')),
    );

    const client = await pool.connect();
    try {
      await this.ensureMigrationTable(client);
      const { rows: appliedRows } = await client.query<AppliedMigrationRow>(
        'SELECT version, executed_at, checksum FROM __schema_migrations',
      );
      const { exactMap, normalizedMap } = this.buildAppliedLookup(appliedRows);

      return files.map((file) => {
        const existing = exactMap.get(file) || normalizedMap.get(normalizeMigrationKey(file));
        return {
          file,
          applied: !!existing,
          executedAt: existing?.executed_at,
          checksum: existing?.checksum,
        };
      });
    } finally {
      client.release();
    }
  }
}
