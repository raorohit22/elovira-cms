/**
 * @fileoverview Unit Test Suite for CatalogRepository (Tier-1 Clean Architecture)
 * @module modules/catalog/repositories/catalog.repository.spec
 * @description
 * Rigorously verifies:
 * 1. Fail-fast mechanics: Throws DatabaseConnectionException (503) when DB pool is disconnected.
 * 2. Proper SQL query parameterization and RLS tenant injection.
 * 3. PostgreSQL error code translation (23505 unique violation -> ConflictException).
 *
 * @enterprise-standard CNCF / Clean Architecture Verification Standard
 */

import { CatalogRepository } from './catalog.repository';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { DatabaseConnectionException, DatabaseQueryException } from '../../../infrastructure/database/database.exceptions';
import { HttpStatus } from '@nestjs/common';

describe('CatalogRepository (Tier-1 Clean Architecture)', () => {
  let repository: CatalogRepository;
  let mockDbService: Partial<DatabaseService>;

  const tenantId = 'tenant_repo_test';

  describe('Fail-Fast Persistence Resilience', () => {
    it('should fail fast and throw DatabaseConnectionException when pool is null', async () => {
      mockDbService = {
        getPrimaryPool: jest.fn().mockReturnValue(null),
        query: jest.fn(),
      };

      repository = new CatalogRepository(mockDbService as DatabaseService);

      await expect(repository.findUomByCode(tenantId, 'PCS')).rejects.toThrow(
        DatabaseConnectionException,
      );
      await expect(repository.findUomByCode(tenantId, 'PCS')).rejects.toThrow(
        expect.objectContaining({
          status: HttpStatus.SERVICE_UNAVAILABLE,
        }),
      );
    });
  });

  describe('PostgreSQL Parameterized Execution & Error Translation', () => {
    it('should query through DatabaseService with RLS tenant context', async () => {
      const mockRows = [
        {
          id: 'uom_123',
          tenant_id: tenantId,
          uom_code: 'PCS',
          uom_name: 'Pieces',
          is_integer: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      mockDbService = {
        getPrimaryPool: jest.fn().mockReturnValue({ totalCount: 10 } as any),
        query: jest.fn().mockResolvedValue({ rows: mockRows, rowCount: 1 }),
      };

      repository = new CatalogRepository(mockDbService as DatabaseService);

      const result = await repository.findUomByCode(tenantId, 'PCS');
      expect(result).toBeDefined();
      expect(result?.uomCode).toBe('PCS');
      expect(mockDbService.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT id, tenant_id, uom_code'),
        [tenantId, 'PCS'],
        tenantId,
        undefined,
      );
    });

    it('should translate PostgreSQL 23505 error to ConflictException (409)', async () => {
      const pgUniqueError = {
        code: '23505',
        detail: 'Key (tenant_id, uom_code)=(tenant_repo_test, PCS) already exists.',
      };

      mockDbService = {
        getPrimaryPool: jest.fn().mockReturnValue({ totalCount: 10 } as any),
        query: jest.fn().mockRejectedValue(pgUniqueError),
      };

      repository = new CatalogRepository(mockDbService as DatabaseService);

      await expect(
        repository.createUom({
          id: 'uom_new',
          tenantId,
          uomCode: 'PCS',
          uomName: 'Pieces',
          isInteger: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      ).rejects.toThrow(DatabaseQueryException);

      await expect(
        repository.createUom({
          id: 'uom_new',
          tenantId,
          uomCode: 'PCS',
          uomName: 'Pieces',
          isInteger: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      ).rejects.toThrow(
        expect.objectContaining({
          status: HttpStatus.CONFLICT,
        }),
      );
    });
  });
});
