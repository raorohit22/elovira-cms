/**
 * @fileoverview Enterprise Database Exceptions & Postgres Error Translation
 * @module infrastructure/database/database.exceptions
 * @description
 * Strongly-typed domain/infrastructure exceptions standardizing PostgreSQL error codes
 * into enterprise RFC 7807 problem details and appropriate HTTP status codes:
 * - 23505 (unique_violation) -> 409 Conflict
 * - 23503 (foreign_key_violation) -> 400 Bad Request
 * - 23502 (not_null_violation) -> 400 Bad Request
 * - 23514 (check_violation) -> 400 Bad Request
 * - 57014 (query_canceled / statement_timeout) -> 504 Gateway Timeout
 * - Connection failures / Pool exhaustion -> 503 Service Unavailable
 *
 * @enterprise-standard CNCF / RFC 7807 Problem Details for HTTP APIs
 */

import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * Thrown when database connection pool is unavailable, exhausted, or unreachable.
 * Maps to HTTP 503 Service Unavailable.
 */
export class DatabaseConnectionException extends HttpException {
  constructor(message = 'Database service is temporarily unavailable. Connection pool not ready.') {
    super(
      {
        statusCode: HttpStatus.SERVICE_UNAVAILABLE,
        error: 'Service Unavailable',
        message,
        code: 'DB_CONNECTION_UNAVAILABLE',
      },
      HttpStatus.SERVICE_UNAVAILABLE,
    );
  }
}

/**
 * Thrown when an entity lookup fails to find matching record in the database.
 * Maps to HTTP 404 Not Found.
 */
export class EntityNotFoundException extends HttpException {
  constructor(entityName: string, identifier: string | number) {
    super(
      {
        statusCode: HttpStatus.NOT_FOUND,
        error: 'Not Found',
        message: `${entityName} with identifier '${identifier}' was not found.`,
        code: 'ENTITY_NOT_FOUND',
      },
      HttpStatus.NOT_FOUND,
    );
  }
}

/**
 * Thrown on optimistic locking or concurrency conflicts.
 * Maps to HTTP 409 Conflict.
 */
export class OptimisticLockException extends HttpException {
  constructor(message = 'Record has been modified by another concurrent transaction. Please refresh and retry.') {
    super(
      {
        statusCode: HttpStatus.CONFLICT,
        error: 'Conflict',
        message,
        code: 'OPTIMISTIC_LOCK_CONFLICT',
      },
      HttpStatus.CONFLICT,
    );
  }
}

/**
 * General database query exception wrapping PostgreSQL errors with mapped HTTP status codes.
 */
export class DatabaseQueryException extends HttpException {
  public readonly sqlCode?: string;

  constructor(message: string, sqlCode?: string, status: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR) {
    super(
      {
        statusCode: status,
        error: status === HttpStatus.CONFLICT ? 'Conflict' : status === HttpStatus.BAD_REQUEST ? 'Bad Request' : 'Internal Server Error',
        message,
        sqlCode,
      },
      status,
    );
    this.sqlCode = sqlCode;
  }
}

/**
 * Maps raw PostgreSQL driver errors to typed enterprise exceptions.
 *
 * @param error - Raw error caught from pg Pool or Client
 * @param contextMessage - Contextual operation description (e.g., 'Failed to create item')
 * @returns Mapped enterprise exception
 */
export function mapPostgresError(error: unknown, contextMessage = 'Database operation failed'): Error {
  if (error instanceof HttpException) {
    return error;
  }

  const pgError = error as { code?: string; detail?: string; message?: string; constraint?: string };
  const sqlCode = pgError?.code;
  const detail = pgError?.detail || pgError?.message || 'Unknown database error';

  switch (sqlCode) {
    case '23505': // unique_violation
      return new DatabaseQueryException(
        `Unique constraint violation: ${detail}`,
        sqlCode,
        HttpStatus.CONFLICT,
      );

    case '23503': // foreign_key_violation
      return new DatabaseQueryException(
        `Foreign key constraint violation: ${detail}`,
        sqlCode,
        HttpStatus.BAD_REQUEST,
      );

    case '23502': // not_null_violation
      return new DatabaseQueryException(
        `Non-nullable column constraint violation: ${detail}`,
        sqlCode,
        HttpStatus.BAD_REQUEST,
      );

    case '23514': // check_violation
      return new DatabaseQueryException(
        `Check constraint violation: ${detail}`,
        sqlCode,
        HttpStatus.BAD_REQUEST,
      );

    case '57014': // query_canceled / statement_timeout
      return new DatabaseQueryException(
        `Database query timed out: ${detail}`,
        sqlCode,
        HttpStatus.GATEWAY_TIMEOUT,
      );

    case '08000': // connection_exception
    case '08003': // connection_does_not_exist
    case '08006': // connection_failure
    case '57P01': // admin_shutdown
      return new DatabaseConnectionException(
        `Database connection error: ${detail}`,
      );

    default:
      return new DatabaseQueryException(
        `${contextMessage}: ${detail}`,
        sqlCode,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
  }
}
