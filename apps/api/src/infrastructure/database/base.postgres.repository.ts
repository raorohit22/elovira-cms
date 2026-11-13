/**
 * @fileoverview Base PostgreSQL Repository Implementation (Fail-Fast, RLS & Error Mapping)
 * @module infrastructure/database/base.postgres.repository
 * @description
 * Abstract enterprise base repository providing:
 * - Fail-fast database checks: throws DatabaseConnectionException (HTTP 503) if connection drops
 * - Row-Level Security (RLS) tenant context propagation via DatabaseService
 * - Intelligent Query Routing: Transparently directs SELECT queries to Read Replicas
 * - Parameterized query safety preventing SQL injection
 * - Automatic error translation via mapPostgresError()
 *
 * @enterprise-standard MNC Microservice Data Access & High-Availability Persistence Standard
 */

import { Logger } from '@nestjs/common';
import { Pool, QueryResult } from 'pg';
import { DatabaseService, QueryOptions } from './database.service';
import { IBaseRepository } from '../../common/repositories/repository.interface';
import { DatabaseConnectionException, mapPostgresError } from './database.exceptions';

export abstract class BasePostgresRepository<T, ID = string> implements IBaseRepository<T, ID> {
  protected readonly logger: Logger;
  protected abstract readonly tableName: string;

  constructor(
    protected readonly dbService: DatabaseService,
    loggerName?: string,
  ) {
    this.logger = new Logger(loggerName || this.constructor.name);
  }

  /**
   * Validates and retrieves the active primary connection pool.
   * Throws DatabaseConnectionException (503) if the pool is uninitialized or degraded.
   */
  protected getPool(): Pool {
    const pool = this.dbService.getPrimaryPool();
    if (!pool) {
      throw new DatabaseConnectionException(`Database connection pool is uninitialized for repository '${this.constructor.name}'`);
    }
    return pool;
  }

  /**
   * Executes a parameterized SQL query with automatic RLS and fail-fast error translation.
   *
   * @param sql - Parameterized SQL query string.
   * @param params - Query parameters.
   * @param tenantId - Optional tenant ID.
   * @param options - Routing options (useReplica).
   */
  protected async executeQuery<R = any>(
    sql: string,
    params: unknown[] = [],
    tenantId?: string,
    options?: QueryOptions,
  ): Promise<QueryResult<R>> {
    // Assert active database pool (fail-fast)
    this.getPool();

    try {
      return await this.dbService.query<R>(sql, params, tenantId, options);
    } catch (error) {
      throw mapPostgresError(error, `Query execution failed on table '${this.tableName}'`);
    }
  }

  /**
   * Abstract CRUD methods to be customized per domain entity.
   */
  abstract findById(id: ID, tenantId?: string): Promise<T | null>;
  abstract create(entity: Partial<T>, tenantId?: string): Promise<T>;
  abstract update(id: ID, entity: Partial<T>, tenantId?: string): Promise<T>;
  abstract delete(id: ID, tenantId?: string): Promise<boolean>;
  abstract findAll(filter?: Record<string, unknown>, tenantId?: string): Promise<T[]>;
}
