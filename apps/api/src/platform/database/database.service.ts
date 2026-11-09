/**
 * @fileoverview Dual-Pool PostgreSQL 17 Database Engine with Native Row-Level Security
 * @description
 * Manages separate primary writer and read-replica connection pools.
 * Injects `app.current_tenant_id` session settings with `is_local=true` to guarantee
 * transactional tenant isolation without connection pool contamination.
 */

import { Injectable, Inject, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Pool, PoolClient, QueryResult, QueryResultRow } from 'pg';
import { AppLoggerService } from '../logging/logger.service';

export interface QueryOptions {
  useReplica?: boolean;
}

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private primaryPool!: Pool;
  private replicaPool!: Pool;

  constructor(@Inject(AppLoggerService) private readonly logger: AppLoggerService) {}

  onModuleInit(): void {
    const primaryUrl =
      process.env.DATABASE_URL ||
      'postgresql://postgres:postgres@localhost:5432/elovira_core?sslmode=disable';

    const replicaUrl = process.env.DATABASE_REPLICA_URL || primaryUrl; // Defaults to primary if replica is not explicitly configured

    this.primaryPool = new Pool({
      connectionString: primaryUrl,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });

    this.replicaPool = new Pool({
      connectionString: replicaUrl,
      max: 30,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });

    this.primaryPool.on('error', (err) => {
      this.logger.error(
        `[DB:Primary] Unexpected idle client error: ${err.message}`,
        err.stack,
        'DatabaseService',
      );
    });

    this.replicaPool.on('error', (err) => {
      this.logger.error(
        `[DB:Replica] Unexpected idle client error: ${err.message}`,
        err.stack,
        'DatabaseService',
      );
    });

    this.logger.log('[DB] Dual PostgreSQL connection pools initialized.', 'DatabaseService');
  }

  /**
   * Executes a standalone SQL query with parameter binding.
   * Directs SELECT queries to read replica if requested and available.
   */
  async query<R extends QueryResultRow = any>(
    sql: string,
    params?: any[],
    options?: QueryOptions,
  ): Promise<QueryResult<R>> {
    const isSelect = sql.trim().toUpperCase().startsWith('SELECT');
    const pool = options?.useReplica && isSelect ? this.replicaPool : this.primaryPool;
    return pool.query<R>(sql, params);
  }

  /**
   * Acquires a client from primary pool and executes callback inside an isolated transaction.
   */
  async runInTransaction<T>(callback: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.primaryPool.connect();
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Executes a callback within Row-Level Security (RLS) tenant context.
   * `set_config('app.current_tenant_id', $1, true)` with `is_local=true` ensures the
   * session parameter automatically reverts upon COMMIT/ROLLBACK, preventing tenant leakage.
   */
  async runWithTenantContext<T>(
    tenantId: string,
    callback: (client: PoolClient) => Promise<T>,
  ): Promise<T> {
    const client = await this.primaryPool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SELECT set_config('app.current_tenant_id', $1, true);", [tenantId]);
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async onModuleDestroy(): Promise<void> {
    await Promise.all([this.primaryPool.end(), this.replicaPool.end()]);
    this.logger.log('[DB] Connection pools drained successfully.', 'DatabaseService');
  }
}
