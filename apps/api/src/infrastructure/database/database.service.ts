/**
 * @fileoverview Enterprise Database Service (Read Replicas, PgBouncer Pooling & RLS)
 * @module infrastructure/database/database.service
 * @description
 * High-performance, horizontally scalable PostgreSQL database service:
 * - Dual-Pool Architecture: Primary Pool (writes, DDL, transactions) & Read Replica Pool (reads)
 * - Intelligent Query Routing: Transparently routes non-locking SELECT queries to read replicas
 * - PgBouncer Transaction Pooling Compatibility: Automatic `is_local=true` tenant scoping
 * - High-Availability (HA) Circuit Breaker: Automatically fails over to Primary if Replica degrades
 * - Zero Tenant Context Leakage: `set_config('app.current_tenant_id', $1, true)` bounded inside transactions
 * - Telemetry & Observability: Live pool statistics (active, idle, waiting clients)
 * - Migration & Seeder Orchestration: Synchronizes relational schema on Primary node
 *
 * @enterprise-standard MNC Enterprise PostgreSQL Multi-Pool & PgBouncer Scaling Architecture
 */

import { Injectable, Logger, OnApplicationShutdown, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool, PoolClient, QueryResult } from 'pg';
import { MigrationRunnerService } from './migration-runner.service';
import { DatabaseSeederService } from './database-seeder.service';

/**
 * Execution options for database queries.
 */
export interface QueryOptions {
  /**
   * If true, explicitly routes query to read replica pool.
   * If false, forces execution on primary (write) pool.
   * If undefined, auto-detects based on SQL command (SELECT -> replica, mutation -> primary).
   */
  useReplica?: boolean;
}

/**
 * Real-time connection pool telemetry metrics.
 */
export interface PoolMetrics {
  totalCount: number;
  idleCount: number;
  waitingCount: number;
}

/**
 * Health and telemetry payload.
 */
export interface DatabaseTelemetry {
  primary: PoolMetrics;
  replica: PoolMetrics;
  hasDedicatedReplica: boolean;
  pgbouncerEnabled: boolean;
}

@Injectable()
export class DatabaseService implements OnApplicationShutdown, OnModuleInit {
  private readonly logger = new Logger(DatabaseService.name);
  private primaryPool: Pool | null = null;
  private replicaPool: Pool | null = null;
  private hasDedicatedReplica = false;

  constructor(
    private readonly configService: ConfigService,
    private readonly migrationRunner: MigrationRunnerService,
    private readonly databaseSeeder: DatabaseSeederService,
  ) {
    this.initPools();
  }

  /**
   * Initializes PostgreSQL connection pools for Primary and optional Read Replica.
   */
  private initPools(): void {
    const primaryUrl = this.getDatabaseUrl();
    const replicaUrl = this.getReplicaDatabaseUrl();

    const poolMax = this.configService.get<number>('app.database.pool.max', 25);
    const idleTimeoutMillis = this.configService.get<number>('app.database.pool.idleTimeoutMillis', 30000);
    const connectionTimeoutMillis = this.configService.get<number>('app.database.pool.connectionTimeoutMillis', 5000);

    if (!primaryUrl) {
      this.logger.warn('[DatabaseService] DATABASE_URL not configured. Operating in disconnected fallback mode.');
      return;
    }

    try {
      // 1. Initialize Primary Connection Pool (Writes, DDL, Transactions)
      this.primaryPool = new Pool({
        connectionString: primaryUrl,
        max: poolMax,
        idleTimeoutMillis,
        connectionTimeoutMillis,
      });

      this.primaryPool.on('error', (err) => {
        this.logger.error(`[DatabaseService:Primary] Unexpected idle client error: ${err.message}`, err.stack);
      });

      this.logger.log(`[DatabaseService] Initialized Primary connection pool (Max: ${poolMax}).`);

      // 2. Initialize Read Replica Connection Pool (Read-Only Scalability)
      if (replicaUrl && replicaUrl !== primaryUrl) {
        this.replicaPool = new Pool({
          connectionString: replicaUrl,
          max: poolMax,
          idleTimeoutMillis,
          connectionTimeoutMillis,
        });

        this.replicaPool.on('error', (err) => {
          this.logger.error(`[DatabaseService:Replica] Unexpected idle client error: ${err.message}`, err.stack);
        });

        this.hasDedicatedReplica = true;
        this.logger.log(`[DatabaseService] Initialized dedicated Read Replica pool (Max: ${poolMax}).`);
      } else {
        // Alias replica pool to primary pool when no separate replica is configured
        this.replicaPool = this.primaryPool;
        this.hasDedicatedReplica = false;
        this.logger.log('[DatabaseService] No separate DATABASE_REPLICA_URL configured. Read queries routed via Primary pool.');
      }
    } catch (error) {
      this.logger.warn(`[DatabaseService] Failed to initialize connection pools: ${(error as Error).message}`);
    }
  }

  /**
   * Resolves the configured Primary PostgreSQL connection string.
   */
  getDatabaseUrl(): string {
    return this.configService.get<string>('app.database.url') || process.env.DATABASE_URL || '';
  }

  /**
   * Resolves the configured Read Replica connection string if available.
   */
  getReplicaDatabaseUrl(): string | undefined {
    return this.configService.get<string>('app.database.replicaUrl') || process.env.DATABASE_REPLICA_URL || undefined;
  }

  /**
   * Returns the primary connection pool (for backward compatibility).
   */
  getPool(): Pool | null {
    return this.primaryPool;
  }

  /**
   * Returns the primary connection pool explicitly.
   */
  getPrimaryPool(): Pool | null {
    return this.primaryPool;
  }

  /**
   * Returns the read replica connection pool.
   */
  getReplicaPool(): Pool | null {
    return this.replicaPool;
  }

  /**
   * Indicates whether a distinct physical read replica pool is active.
   */
  hasReplica(): boolean {
    return this.hasDedicatedReplica;
  }

  /**
   * Evaluates whether a SQL statement is safe for read replica execution.
   * Pure non-locking SELECT queries are considered read-only.
   *
   * @param sql - Raw SQL statement.
   * @returns True if read-only, false if mutation or lock acquisition.
   */
  isReadOnlyQuery(sql: string): boolean {
    if (!sql || typeof sql !== 'string') {
      return false;
    }
    // Remove multi-line and single-line SQL comments
    const clean = sql.replace(/\/\*[\s\S]*?\*\/|--.*$/gm, '').trim().toUpperCase();
    return (
      clean.startsWith('SELECT') &&
      !clean.includes('FOR UPDATE') &&
      !clean.includes('FOR SHARE') &&
      !clean.includes('INTO ')
    );
  }

  /**
   * Executes a parameterized SQL query with automatic tenant RLS session context
   * and intelligent Primary / Read Replica routing.
   *
   * @param sql - Parameterized query string.
   * @param params - Query parameters.
   * @param tenantId - Optional tenant ID to enforce Row-Level Security.
   * @param options - Routing options (explicit useReplica flag).
   */
  async query<T = any>(
    sql: string,
    params: unknown[] = [],
    tenantId?: string,
    options?: QueryOptions,
  ): Promise<QueryResult<T>> {
    const shouldRouteToReplica =
      options?.useReplica === true ||
      (options?.useReplica === undefined && this.isReadOnlyQuery(sql));

    const targetPool = shouldRouteToReplica && this.replicaPool ? this.replicaPool : this.primaryPool;

    if (!targetPool) {
      throw new Error('Database connection pool is not initialized');
    }

    try {
      return await this.executeQueryOnPool<T>(targetPool, sql, params, tenantId);
    } catch (error) {
      // High-Availability Circuit Breaker: If read query failed on dedicated replica, failover to primary
      if (shouldRouteToReplica && targetPool !== this.primaryPool && this.primaryPool) {
        this.logger.warn(
          `[DatabaseService] Read replica query error: ${(error as Error).message}. Failing over to Primary pool for zero-downtime HA.`,
        );
        return await this.executeQueryOnPool<T>(this.primaryPool, sql, params, tenantId);
      }
      throw error;
    }
  }

  /**
   * Explicit convenience method targeting the Read Replica connection pool.
   *
   * @param sql - Parameterized SELECT query string.
   * @param params - Query parameters.
   * @param tenantId - Optional tenant ID.
   */
  async queryRead<T = any>(
    sql: string,
    params: unknown[] = [],
    tenantId?: string,
  ): Promise<QueryResult<T>> {
    return this.query<T>(sql, params, tenantId, { useReplica: true });
  }

  /**
   * Low-level pool execution with transaction-scoped tenant isolation.
   * Uses BEGIN ... COMMIT with `is_local=true` in set_config to guarantee that
   * `app.current_tenant_id` resets automatically when returned to PgBouncer / pg.Pool.
   */
  private async executeQueryOnPool<T>(
    pool: Pool,
    sql: string,
    params: unknown[],
    tenantId?: string,
  ): Promise<QueryResult<T>> {
    const client = await pool.connect();
    try {
      if (tenantId) {
        await client.query('BEGIN');
        await client.query("SELECT set_config('app.current_tenant_id', $1, true);", [tenantId]);
        const result = await client.query<T>(sql, params);
        await client.query('COMMIT');
        return result;
      } else {
        return await client.query<T>(sql, params);
      }
    } catch (err) {
      if (tenantId) {
        await client.query('ROLLBACK').catch(() => {});
      }
      throw err;
    } finally {
      client.release();
    }
  }

  /**
   * Executes an atomic database transaction strictly on the Primary connection pool.
   * Automatically executes COMMIT on success or ROLLBACK on failure.
   *
   * @param callback - Asynchronous transactional work receiving the active PoolClient.
   * @param tenantId - Optional tenant ID for RLS partitioning.
   * @returns Result of the transactional callback.
   */
  async transaction<T>(
    callback: (client: PoolClient) => Promise<T>,
    tenantId?: string,
  ): Promise<T> {
    if (!this.primaryPool) {
      throw new Error('Database connection pool is not initialized');
    }

    const client = await this.primaryPool.connect();
    try {
      await client.query('BEGIN');
      if (tenantId) {
        await client.query("SELECT set_config('app.current_tenant_id', $1, true);", [tenantId]);
      }
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }

  /**
   * Captures live telemetry metrics across connection pools.
   */
  getTelemetry(): DatabaseTelemetry {
    return {
      primary: {
        totalCount: this.primaryPool?.totalCount || 0,
        idleCount: this.primaryPool?.idleCount || 0,
        waitingCount: this.primaryPool?.waitingCount || 0,
      },
      replica: {
        totalCount: this.replicaPool?.totalCount || 0,
        idleCount: this.replicaPool?.idleCount || 0,
        waitingCount: this.replicaPool?.waitingCount || 0,
      },
      hasDedicatedReplica: this.hasDedicatedReplica,
      pgbouncerEnabled: this.configService.get<boolean>('app.database.pgbouncer.enabled', false),
    };
  }

  /**
   * Evaluates database health across Primary and Read Replica nodes.
   */
  async ping(): Promise<{
    status: string;
    primary: string;
    replica: string;
    timestamp: string;
    telemetry: DatabaseTelemetry;
  }> {
    let primaryStatus = 'healthy';
    let replicaStatus = 'healthy';

    if (this.primaryPool) {
      try {
        await this.primaryPool.query('SELECT 1;');
      } catch {
        primaryStatus = 'degraded';
      }
    } else {
      primaryStatus = 'unconfigured';
    }

    if (this.hasDedicatedReplica && this.replicaPool) {
      try {
        await this.replicaPool.query('SELECT 1;');
      } catch {
        replicaStatus = 'degraded';
      }
    } else {
      replicaStatus = this.primaryPool ? 'aliased-to-primary' : 'unconfigured';
    }

    const overallStatus = primaryStatus === 'healthy' ? 'healthy' : 'degraded';

    return {
      status: overallStatus,
      primary: primaryStatus,
      replica: replicaStatus,
      timestamp: new Date().toISOString(),
      telemetry: this.getTelemetry(),
    };
  }

  /**
   * Executes all pending SQL migrations strictly on the Primary node.
   */
  async runMigrations(): Promise<string[]> {
    const migrationUrl = this.configService.get<string>('app.database.migrationUrl') || this.getDatabaseUrl();
    const adminPool = new Pool({ connectionString: migrationUrl });
    try {
      return await this.migrationRunner.runMigrations(adminPool);
    } finally {
      await adminPool.end().catch(() => {});
    }
  }

  /**
   * Executes baseline database seeding strictly on the Primary node.
   */
  async seed(): Promise<void> {
    if (!this.primaryPool) {
      throw new Error('Database pool not initialized. Cannot run seeds.');
    }
    return this.databaseSeeder.seed(this.primaryPool);
  }

  /**
   * Automatically executes migrations and baseline database seeding on module initialization.
   */
  async onModuleInit(): Promise<void> {
    const autoMigrate =
      this.configService.get<string>('DATABASE_AUTO_MIGRATE') ??
      process.env.DATABASE_AUTO_MIGRATE ??
      'true';

    if (autoMigrate !== 'false' && this.primaryPool) {
      try {
        this.logger.log('[DatabaseService] Automatically checking and running pending schema migrations...');
        const applied = await this.runMigrations();
        this.logger.log(`[DatabaseService] Schema migrations check complete. Applied ${applied.length} new migration(s).`);

        this.logger.log('[DatabaseService] Automatically executing baseline database seeding...');
        await this.seed();
        this.logger.log('[DatabaseService] Baseline database seeding verified and complete.');
      } catch (error) {
        this.logger.error(
          `[DatabaseService] Automated startup migration/seeding encountered an issue: ${(error as Error).message}`,
          (error as Error).stack,
        );
      }
    }
  }

  /**
   * Gracefully drains all connection pools on application shutdown.
   */
  async onApplicationShutdown(): Promise<void> {
    if (this.replicaPool && this.replicaPool !== this.primaryPool) {
      this.logger.log('[DatabaseService] Closing Read Replica connection pool...');
      if (typeof this.replicaPool.end === "function") await this.replicaPool.end();
    }
    if (this.primaryPool) {
      this.logger.log('[DatabaseService] Closing Primary PostgreSQL connection pool...');
      if (typeof this.primaryPool.end === "function") await this.primaryPool.end();
    }
  }
}
