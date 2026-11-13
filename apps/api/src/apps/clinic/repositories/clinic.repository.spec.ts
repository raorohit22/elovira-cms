/**
 * @fileoverview Unit Test Suite for ClinicRepository (Clean Architecture & Fail-Fast Database Resilience)
 * @module modules/clinic/repositories/clinic.repository.spec
 * @description
 * Verifies:
 * 1. Fail-fast mechanics: Throws DatabaseConnectionException (HTTP 503) when pool is null.
 * 2. Parameterized SQL execution with forced RLS tenant context.
 * 3. PostgreSQL error translation (23505 unique violation -> ConflictException).
 *
 * @enterprise-standard CNCF / Clean Architecture Verification Standard
 */

import { ClinicRepository } from './clinic.repository';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { DatabaseConnectionException, DatabaseQueryException } from '../../../infrastructure/database/database.exceptions';
import { HttpStatus } from '@nestjs/common';

describe('ClinicRepository (Clean Architecture Resilience)', () => {
  let repository: ClinicRepository;
  let mockDbService: Partial<DatabaseService>;

  const tenantId = 'tenant_clinic_repo_test';

  describe('Fail-Fast Persistence Resilience', () => {
    it('should fail fast and throw DatabaseConnectionException (503) when pool is offline', async () => {
      mockDbService = {
        getPrimaryPool: jest.fn().mockReturnValue(null),
        query: jest.fn(),
      };

      repository = new ClinicRepository(mockDbService as DatabaseService);

      await expect(repository.findPatientByMrn(tenantId, 'MRN-2026-ABCDEF')).rejects.toThrow(
        DatabaseConnectionException,
      );
      await expect(repository.findPatientByMrn(tenantId, 'MRN-2026-ABCDEF')).rejects.toThrow(
        expect.objectContaining({
          status: HttpStatus.SERVICE_UNAVAILABLE,
        }),
      );
    });
  });

  describe('PostgreSQL Parameterized Execution & Error Translation', () => {
    it('should execute query with RLS tenant context when pool is healthy', async () => {
      const mockPatient = {
        id: 'pat_123',
        tenant_id: tenantId,
        mrn: 'MRN-2026-112233',
        first_name: 'Arthur',
        last_name: 'Dent',
        date_of_birth: new Date('1980-01-01'),
        gender: 'MALE',
        phone: '+1-555-0999',
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      };

      mockDbService = {
        getPrimaryPool: jest.fn().mockReturnValue({ totalCount: 10 } as any),
        query: jest.fn().mockResolvedValue({ rows: [mockPatient], rowCount: 1 }),
      };

      repository = new ClinicRepository(mockDbService as DatabaseService);

      const patient = await repository.findPatientByMrn(tenantId, 'MRN-2026-112233');
      expect(patient).toBeDefined();
      expect(patient?.firstName).toBe('Arthur');
      expect(mockDbService.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT * FROM cln_patients WHERE tenant_id = $1 AND mrn = $2'),
        [tenantId, 'MRN-2026-112233'],
        tenantId,
        undefined,
      );
    });

    it('should translate PostgreSQL 23505 unique violation into ConflictException (409)', async () => {
      const pgUniqueError = {
        code: '23505',
        detail: 'Key (tenant_id, mrn)=(tenant_test, MRN-2026-DUP) already exists.',
      };

      mockDbService = {
        getPrimaryPool: jest.fn().mockReturnValue({ totalCount: 10 } as any),
        query: jest.fn().mockRejectedValue(pgUniqueError),
      };

      repository = new ClinicRepository(mockDbService as DatabaseService);

      await expect(
        repository.create({
          id: 'pat_dup',
          tenantId,
          mrn: 'MRN-2026-DUP',
          firstName: 'Duplicate',
          lastName: 'Patient',
          dateOfBirth: '1990-01-01',
          gender: 'MALE',
          phone: '+1-555-0000',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      ).rejects.toThrow(DatabaseQueryException);

      await expect(
        repository.create({
          id: 'pat_dup',
          tenantId,
          mrn: 'MRN-2026-DUP',
          firstName: 'Duplicate',
          lastName: 'Patient',
          dateOfBirth: '1990-01-01',
          gender: 'MALE',
          phone: '+1-555-0000',
          isActive: true,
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
