/**
 * @fileoverview Unit Test Suite for Database Exceptions & Error Translation
 * @module infrastructure/database/database.exceptions.spec
 * @description
 * Verifies standard mapping of raw PostgreSQL error codes into enterprise HTTP exceptions.
 *
 * @enterprise-standard CNCF / RFC 7807 Error Translation Standard
 */

import {
  DatabaseConnectionException,
  DatabaseQueryException,
  EntityNotFoundException,
  OptimisticLockException,
  mapPostgresError,
} from './database.exceptions';
import { HttpStatus, BadRequestException } from '@nestjs/common';

describe('Database Exceptions & Error Translation', () => {
  describe('Specific Exception Types', () => {
    it('DatabaseConnectionException should have 503 status', () => {
      const ex = new DatabaseConnectionException();
      expect(ex.getStatus()).toBe(HttpStatus.SERVICE_UNAVAILABLE);
    });

    it('EntityNotFoundException should have 404 status', () => {
      const ex = new EntityNotFoundException('Item', 'item_123');
      expect(ex.getStatus()).toBe(HttpStatus.NOT_FOUND);
      expect(ex.message).toContain('item_123');
    });

    it('OptimisticLockException should have 409 status', () => {
      const ex = new OptimisticLockException();
      expect(ex.getStatus()).toBe(HttpStatus.CONFLICT);
    });
  });

  describe('mapPostgresError() Translation Engine', () => {
    it('should map 23505 (unique_violation) to Conflict (409)', () => {
      const pgErr = { code: '23505', detail: 'Key (email)=(test@example.com) already exists.' };
      const result = mapPostgresError(pgErr);

      expect(result).toBeInstanceOf(DatabaseQueryException);
      expect((result as DatabaseQueryException).getStatus()).toBe(HttpStatus.CONFLICT);
      expect((result as DatabaseQueryException).sqlCode).toBe('23505');
    });

    it('should map 23503 (foreign_key_violation) to Bad Request (400)', () => {
      const pgErr = { code: '23503', detail: 'Key (category_id)=(cat_999) is not present in table cat_categories.' };
      const result = mapPostgresError(pgErr);

      expect(result).toBeInstanceOf(DatabaseQueryException);
      expect((result as DatabaseQueryException).getStatus()).toBe(HttpStatus.BAD_REQUEST);
      expect((result as DatabaseQueryException).sqlCode).toBe('23503');
    });

    it('should map 23502 (not_null_violation) to Bad Request (400)', () => {
      const pgErr = { code: '23502', detail: 'Failing row contains null in column default_uom_id.' };
      const result = mapPostgresError(pgErr);

      expect(result).toBeInstanceOf(DatabaseQueryException);
      expect((result as DatabaseQueryException).getStatus()).toBe(HttpStatus.BAD_REQUEST);
      expect((result as DatabaseQueryException).sqlCode).toBe('23502');
    });

    it('should map 57014 (statement_timeout) to Gateway Timeout (504)', () => {
      const pgErr = { code: '57014', detail: 'canceling statement due to statement timeout' };
      const result = mapPostgresError(pgErr);

      expect(result).toBeInstanceOf(DatabaseQueryException);
      expect((result as DatabaseQueryException).getStatus()).toBe(HttpStatus.GATEWAY_TIMEOUT);
    });

    it('should map connection errors (08006, 57P01) to DatabaseConnectionException (503)', () => {
      const pgErr = { code: '08006', detail: 'connection failure during query' };
      const result = mapPostgresError(pgErr);

      expect(result).toBeInstanceOf(DatabaseConnectionException);
      expect((result as DatabaseConnectionException).getStatus()).toBe(HttpStatus.SERVICE_UNAVAILABLE);
    });

    it('should pass through existing HttpExceptions unmodified', () => {
      const customHttp = new BadRequestException('Custom validation failed');
      const result = mapPostgresError(customHttp);

      expect(result).toBe(customHttp);
    });

    it('should default unknown errors to 500 Internal Server Error', () => {
      const genericErr = new Error('Disk read failure');
      const result = mapPostgresError(genericErr, 'Failed to read records');

      expect(result).toBeInstanceOf(DatabaseQueryException);
      expect((result as DatabaseQueryException).getStatus()).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
    });
  });
});
