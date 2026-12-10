/**
 * @fileoverview Unit tests for Product-Mode Permission Matrix, User Provisioning & Turnkey Admin Seeding
 */

import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import {
  buildPermissionMatrixFromGrants,
  extractCanonicalPermissionsFromMatrix,
} from '../constants/permission-matrix-catalog';
import { UserManagementService } from '../services/user-management.service';
import { DatabaseSeederService } from '../../../infrastructure/database/database-seeder.service';
import { hasAllPermissions } from '../../../common/utils/permission-matcher';

describe('Product-Mode Permission Matrix & User Provisioning', () => {
  it('round-trips checked module matrix rows into canonical backend/frontend permission grants', () => {
    const emptyMatrix = buildPermissionMatrixFromGrants([]);
    expect(emptyMatrix.length).toBe(4);

    // Enable Laboratory (view + verify/delete), Pharmacy (view + create), Invoices (view), Users (view + create)
    const customized = emptyMatrix.map((sec) => ({
      ...sec,
      modules: sec.modules.map((mod) => {
        if (mod.id === 'laboratory') {
          return { ...mod, view: true, create: true, edit: true, delete: true };
        }
        if (mod.id === 'pharmacy') {
          return { ...mod, view: true, create: true };
        }
        if (mod.id === 'invoices' || mod.id === 'users') {
          return { ...mod, view: true };
        }
        return mod;
      }),
    }));

    const permissions = extractCanonicalPermissionsFromMatrix(customized);
    expect(permissions).toContain('clinic:lab:read');
    expect(permissions).toContain('clinic:lab:write');
    expect(permissions).toContain('clinic:lab:verify');
    expect(permissions).toContain('clinic:pharmacy:read');
    expect(permissions).toContain('clinic:pharmacy:write');
    expect(permissions).toContain('clinic:prescriptions:read');
    expect(permissions).toContain('clinic:invoices:read');
    expect(permissions).toContain('users:read');
    expect(hasAllPermissions(permissions, ['clinic:lab:verify'])).toBe(true);
    expect(hasAllPermissions(permissions, ['users:write'])).toBe(false);

    const rehydrated = buildPermissionMatrixFromGrants(permissions);
    const diagSec = rehydrated.find((s) => s.id === 'diagnostics_pharmacy');
    const labRow = diagSec?.modules.find((m) => m.id === 'laboratory');
    expect(labRow?.view).toBe(true);
    expect(labRow?.create).toBe(true);
    expect(labRow?.delete).toBe(true);

    const adminSec = rehydrated.find((s) => s.id === 'administration');
    const usersRow = adminSec?.modules.find((m) => m.id === 'users');
    expect(usersRow?.view).toBe(true);
    expect(usersRow?.create).toBe(false);
  });

  describe('UserManagementService provisioning & safety guards', () => {
    const createMockServices = () => {
      const queries: Array<{ sql: string; params: unknown[] }> = [];
      const txClient = {
        query: jest.fn(async (sql: string, params: unknown[] = []) => {
          queries.push({ sql, params });
          return { rows: [] };
        }),
      };
      const dbService = {
        query: jest.fn(async (sql: string, params: unknown[] = []) => {
          queries.push({ sql, params });
          return { rows: [] };
        }),
        transaction: jest.fn(async (cb: (client: typeof txClient) => Promise<unknown>) => cb(txClient)),
      };
      const passwordService = {
        hashPassword: jest.fn().mockResolvedValue('$hashed_pw$'),
        verifyPassword: jest.fn().mockResolvedValue(true),
      };
      const iamService = {
        invalidateTenantPermissions: jest.fn().mockResolvedValue(undefined),
      };
      const service = new UserManagementService(
        dbService as never,
        passwordService as never,
        iamService as never,
      );
      return { service, dbService, txClient, passwordService, iamService, queries };
    };

    it('rejects duplicate user email cleanly with ConflictException', async () => {
      const { service, dbService } = createMockServices();
      dbService.query.mockResolvedValueOnce({ rows: [{ id: 'usr_existing' }] });

      await expect(
        service.createUser(
          'system',
          {
            email: 'Nurse.One@clinic.local',
            fullName: 'Nurse One',
            password: 'Password123!',
            roles: ['role_nurse'],
          },
          true,
        ),
      ).rejects.toThrow(ConflictException);
    });

    it('blocks non-SuperAdmin from assigning role_superadmin during user creation', async () => {
      const { service, dbService } = createMockServices();
      dbService.query
        .mockResolvedValueOnce({ rows: [] }) // duplicate email check
        .mockResolvedValueOnce({ rows: [{ id: 'role_superadmin', name: 'SuperAdmin' }] });

      await expect(
        service.createUser(
          'system',
          {
            email: 'escalate@clinic.local',
            fullName: 'Escalate User',
            password: 'Password123!',
            roles: ['role_superadmin'],
          },
          false,
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    it('creates user, syncs both user_roles & user_tenant_memberships, and invalidates permission cache', async () => {
      const { service, dbService, txClient, iamService } = createMockServices();
      dbService.query
        .mockResolvedValueOnce({ rows: [] }) // duplicate check
        .mockResolvedValueOnce({ rows: [{ id: 'role_custom_desk', name: 'Front Desk Custom' }] })
        .mockResolvedValueOnce({
          rows: [
            {
              id: 'usr_new_1',
              email: 'desk@clinic.local',
              first_name: 'Desk',
              last_name: 'Staff',
              status: 'active',
              tenant_id: 'system',
              created_at: '2026-12-10T00:00:00.000Z',
              updated_at: '2026-12-10T00:00:00.000Z',
              roles: ['Front Desk Custom'],
              role_ids: ['role_custom_desk'],
              permissions: ['clinic:appointments:read'],
            },
          ],
        });

      const created = await service.createUser(
        'system',
        {
          email: 'desk@clinic.local',
          fullName: 'Desk Staff',
          password: 'StrongPassword123!',
          roles: ['Front Desk Custom'],
        },
        true,
      );

      expect(created.email).toBe('desk@clinic.local');
      expect(created.roleIds).toEqual(['role_custom_desk']);
      expect(txClient.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO user_roles'),
        expect.arrayContaining(['role_custom_desk', 'system']),
      );
      expect(txClient.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO user_tenant_memberships'),
        expect.arrayContaining(['role_custom_desk', 'system']),
      );
      expect(iamService.invalidateTenantPermissions).toHaveBeenCalled();
    });

    it('prevents self-deactivation, self-deletion, and stripping root SuperAdmin wildcard permissions', async () => {
      const { service, dbService } = createMockServices();

      // Self-deactivation guard
      dbService.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'usr_superadmin_system',
            email: 'admin@elovira.dev',
            first_name: 'Org',
            last_name: 'Admin',
            status: 'active',
            tenant_id: 'system',
            created_at: '2026-01-01T00:00:00.000Z',
            updated_at: '2026-01-01T00:00:00.000Z',
            roles: ['SuperAdmin'],
            role_ids: ['role_superadmin'],
            permissions: ['*'],
          },
        ],
      });

      await expect(
        service.updateUser(
          'system',
          'usr_superadmin_system',
          { isActive: false },
          'usr_superadmin_system',
          true,
        ),
      ).rejects.toThrow(BadRequestException);

      // Self-delete guard
      await expect(
        service.deleteUser('system', 'usr_superadmin_system', 'usr_superadmin_system', true),
      ).rejects.toThrow(BadRequestException);

      // Matrix wildcard protection for role_superadmin
      dbService.query.mockResolvedValueOnce({
        rows: [{ id: 'role_superadmin', is_system: true, tenant_id: 'system' }],
      });
      await expect(
        service.saveRolePermissionsMatrix('system', 'SuperAdmin', [], true),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('DatabaseSeederService product-mode bootstrap', () => {
    const savedEnv = { ...process.env };

    afterEach(() => {
      process.env = { ...savedEnv };
    });

    it('always bootstraps default Organization Admin in production when ALLOW_DEMO_SEED=false and zero admins exist', async () => {
      process.env.NODE_ENV = 'production';
      process.env.ALLOW_DEMO_SEED = 'false';
      process.env.ORGANIZATION_NAME = 'Sunrise Polyclinic';
      process.env.INITIAL_ADMIN_EMAIL = 'owner@sunriseclinic.local';
      process.env.INITIAL_ADMIN_PASSWORD = 'InitialPassword!99';

      const calls: Array<{ sql: string; params?: unknown[] }> = [];
      const mockClient = {
        query: jest.fn(async (sql: string, params?: unknown[]) => {
          calls.push({ sql, params });
          return { rows: [] };
        }),
        release: jest.fn(),
      };
      const mockPool = {
        connect: jest.fn().mockResolvedValue(mockClient),
      };

      const seeder = new DatabaseSeederService();
      await seeder.seed(mockPool as never);

      // Custom organization name was parameterized into tenants insert
      const tenantCall = calls.find((c) => c.sql.includes('INSERT INTO tenants'));
      expect(tenantCall?.params).toEqual(['Sunrise Polyclinic']);

      // Default Organization Admin was created using INITIAL_ADMIN_EMAIL
      const adminInsert = calls.find((c) => c.sql.includes('INSERT INTO users'));
      expect(adminInsert?.params?.[0]).toBe('owner@sunriseclinic.local');

      // Demo accounts (e.g. dr.smith@elovira.dev) were NOT seeded in clean product mode
      const hasDemoAccounts = calls.some((c) => c.sql.includes('dr.smith@elovira.dev'));
      expect(hasDemoAccounts).toBe(false);
    });
  });
});
