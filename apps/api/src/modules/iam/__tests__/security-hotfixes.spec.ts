/**
 * @fileoverview Unit & Exploit Regression Tests for Phase 3A IAM & Clinic Security Hardening
 */

import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IamService } from '../iam.service';
import { IamRepository } from '../repositories/iam.repository';
import { PasswordService } from '../services/password.service';
import { TokenService } from '../services/token.service';
import { RedisService } from '../../../infrastructure/redis/redis.service';
import { TenancyService } from '../../tenancy/tenancy.service';
import { DoctorPortalService } from '../../../apps/clinic/modules/doctor-portal/doctor-portal.service';
import { WorkspaceRepository } from '../../../apps/clinic/modules/workspace/workspace.repository';
import { RequestContext } from '../../../common/context/request-context';
import {
  assertCallerCanAssignPermissions,
  sanitizeSelfProfileMetadata,
} from '../services/iam-security.helpers';
import { AuthenticatedUser } from '../../../common/types/auth.types';

describe('Phase 3A: IAM Privilege Escalation & Clinic IDOR Hardening', () => {
  describe('Self-service profile metadata guard (PATCH /iam/me)', () => {
    it('rejects attempts to set isSuperAdmin, roles, or permissions in self-service metadata', () => {
      expect(() => sanitizeSelfProfileMetadata({ isSuperAdmin: true })).toThrow(ForbiddenException);
      expect(() => sanitizeSelfProfileMetadata({ nested: { roles: ['role_superadmin'] } })).toThrow(
        ForbiddenException,
      );
      expect(() => sanitizeSelfProfileMetadata({ permissions: ['*'] })).toThrow(ForbiddenException);
    });

    it('permits sanitized personal preference and contact metadata objects', () => {
      const clean = sanitizeSelfProfileMetadata({
        phone: '+1-555-0100',
        department: 'Cardiology',
        nursePatientCarePrefs: { vitalsInterval: 'Every 2 Hours', autoEscalate: true },
      });
      expect(clean).toEqual({
        phone: '+1-555-0100',
        department: 'Cardiology',
        nursePatientCarePrefs: { vitalsInterval: 'Every 2 Hours', autoEscalate: true },
      });
    });
  });

  describe('Permission ceiling guard on role provisioning & assignment', () => {
    const restrictedAdmin: AuthenticatedUser = {
      id: 'usr_limited',
      email: 'limited@elovira.dev',
      tenantId: 'system',
      roles: ['role_receptionist'],
      permissions: ['clinic:patients:read', 'clinic:appointments:*', 'iam:roles:create'],
      isSuperAdmin: false,
    };

    it('blocks non-SuperAdmin from granting *, tenancy:*, platform.*, or unheld permissions', () => {
      expect(() => assertCallerCanAssignPermissions(restrictedAdmin, ['*'])).toThrow(ForbiddenException);
      expect(() => assertCallerCanAssignPermissions(restrictedAdmin, ['tenancy:read'])).toThrow(
        ForbiddenException,
      );
      expect(() => assertCallerCanAssignPermissions(restrictedAdmin, ['platform.tenant.read'])).toThrow(
        ForbiddenException,
      );
      expect(() => assertCallerCanAssignPermissions(restrictedAdmin, ['audit:read'])).toThrow(
        ForbiddenException,
      );
      expect(() =>
        assertCallerCanAssignPermissions(restrictedAdmin, ['clinic:appointments:write', 'clinic:patients:read']),
      ).not.toThrow();
    });
  });

  describe('IamRepository hydration invariants', () => {
    it('never derives isSuperAdmin from metadata JSONB when role_superadmin is absent', async () => {
      const mockClient = {
        query: jest.fn(async (sql: string) => {
          if (sql.includes('SET LOCAL')) return { rows: [] };
          if (sql.includes('FROM users u')) {
            return {
              rows: [
                {
                  id: 'usr_attacker',
                  email: 'attacker@elovira.dev',
                  password_hash: '$hash',
                  first_name: 'Attack',
                  last_name: 'User',
                  status: 'active',
                  effective_tenant_id: 'system',
                  tenant_id: 'system',
                  metadata: { isSuperAdmin: true },
                  created_at: new Date(),
                  updated_at: new Date(),
                },
              ],
            };
          }
          if (sql.includes('FROM user_tenant_memberships m')) {
            return {
              rows: [{ tenant_id: 'system', tenant_name: 'System', role_id: 'role_member', is_default: true }],
            };
          }
          if (sql.includes('FROM role_permissions')) {
            return { rows: [{ permission: 'users:read' }] };
          }
          return { rows: [] };
        }),
      };
      const dbService = {
        getPool: () => ({}),
        transaction: jest.fn(async (cb: (client: typeof mockClient) => Promise<unknown>) => cb(mockClient)),
        query: jest.fn().mockResolvedValue({ rows: [] }),
      };

      const repo = new IamRepository(dbService as never);
      const user = await repo.loadUserByLookup({ userId: 'usr_attacker' }, 'system');
      expect(user).not.toBeNull();
      expect(user?.isSuperAdmin).toBe(false);
      expect(user?.permissions).toEqual(['users:read']);
    });

    it('blocks deactivated user_tenant_memberships from falling back to legacy user_roles', async () => {
      const mockClient = {
        query: jest.fn(async (sql: string) => {
          if (sql.includes('SET LOCAL')) return { rows: [] };
          if (sql.includes('FROM users u')) {
            return {
              rows: [
                {
                  id: 'usr_revoked',
                  email: 'revoked@elovira.dev',
                  password_hash: '$hash',
                  first_name: 'Revoked',
                  last_name: 'User',
                  status: 'active',
                  effective_tenant_id: 'system',
                  tenant_id: 'system',
                  metadata: {},
                  created_at: new Date(),
                  updated_at: new Date(),
                },
              ],
            };
          }
          if (sql.includes('FROM user_tenant_memberships m')) {
            return { rows: [] };
          }
          if (sql.includes('COUNT(*)::int AS total FROM user_tenant_memberships')) {
            return { rows: [{ total: 1 }] };
          }
          if (sql.includes('FROM user_roles')) {
            throw new Error('Should not fall back to user_roles when inactive memberships exist');
          }
          return { rows: [] };
        }),
      };
      const dbService = {
        getPool: () => ({}),
        transaction: jest.fn(async (cb: (client: typeof mockClient) => Promise<unknown>) => cb(mockClient)),
        query: jest.fn().mockResolvedValue({ rows: [] }),
      };

      const repo = new IamRepository(dbService as never);
      const user = await repo.loadUserByLookup({ userId: 'usr_revoked' }, 'system');
      expect(user?.roles).toEqual([]);
      expect(user?.permissions).toEqual([]);
    });
  });

  describe('Registration, token revocation on switchTenant & Redis INCR', () => {
    it('prohibits public registration into system tenant after initial user exists', async () => {
      const configService = {
        get: jest.fn((key: string, defVal?: unknown) =>
          key === 'app.jwt.secret' ? 'test-secret-0123456789abcdef' : defVal,
        ),
      } as unknown as ConfigService;
      const redisService = new RedisService(configService);
      const tokenService = new TokenService(configService);
      const passwordService = new PasswordService();
      const iamService = new IamService(passwordService, tokenService, redisService);

      await iamService.register({
        email: 'first.admin@clinic.dev',
        password: 'StrongPassword123!',
        fullName: 'First Admin',
        tenantId: 'system',
      });

      await expect(
        iamService.register({
          email: 'intruder@clinic.dev',
          password: 'StrongPassword123!',
          fullName: 'Intruder User',
          tenantId: 'system',
        }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('increments tenant permission revision monotonically via RedisService.incr', async () => {
      const configService = {
        get: jest.fn((key: string, defVal?: unknown) =>
          key === 'app.jwt.secret' ? 'test-secret-0123456789abcdef' : defVal,
        ),
      } as unknown as ConfigService;
      const redisService = new RedisService(configService);
      const tokenService = new TokenService(configService);
      const iamService = new IamService(new PasswordService(), tokenService, redisService);

      await iamService.invalidateTenantPermissions('tenant_x');
      await iamService.invalidateTenantPermissions('tenant_x');
      expect(await redisService.get('iam:perm_rev:tenant_x')).toBe('2');
    });
  });

  describe('PostgreSQL TenancyService & Clinic IDOR Hardening', () => {
    it('queries PostgreSQL authoritatively in TenancyService.getTenant & listTenants', async () => {
      const dbService = {
        getPool: () => ({}),
        query: jest.fn().mockResolvedValueOnce({
          rows: [
            {
              id: 'system',
              name: 'Elovira Clinic Network',
              slug: 'system',
              plan: 'enterprise',
              is_active: true,
              created_at: '2026-01-01T00:00:00Z',
              updated_at: '2026-01-01T00:00:00Z',
            },
          ],
        }),
      };

      const svc = new TenancyService(dbService as never);
      const tenant = await svc.getTenant('system');
      expect(tenant.name).toBe('Elovira Clinic Network');

      dbService.query.mockResolvedValueOnce({ rows: [] });
      await expect(svc.getTenant('missing')).rejects.toThrow(NotFoundException);
    });

    it('blocks doctors from querying or mutating another practitioner doctorId on DoctorPortalService', async () => {
      const repo = {
        findPractitionerIdByUser: jest.fn().mockResolvedValue('prac_dr_smith'),
        getDoctorDashboard: jest.fn(),
        isAppointmentOwnedByPractitioner: jest.fn().mockResolvedValue(false),
        updateAppointmentStatus: jest.fn(),
      };
      const service = new DoctorPortalService(repo as never);

      const doctorCaller: AuthenticatedUser = {
        id: 'usr_doctor_smith',
        email: 'dr.smith@elovira.dev',
        tenantId: 'system',
        roles: ['role_doctor'],
        permissions: ['clinic:doctor-portal:*', 'clinic:patients:*'],
        isSuperAdmin: false,
      };

      await RequestContext.run(
        { requestId: 'req_1', correlationId: 'cor_1', tenantId: 'system', user: doctorCaller, timestamp: Date.now() },
        async () => {
          await expect(service.getDashboard('system', 'prac_dr_chen')).rejects.toThrow(ForbiddenException);
          await expect(service.updateAppointmentStatus('system', 'apt_other', 'COMPLETED')).rejects.toThrow(
            ForbiddenException,
          );
        },
      );
    });

    it('redacts staff emails in WorkspaceRepository chat-contacts unless includeEmail=true and scopes DMs to caller', async () => {
      const dbService = {
        query: jest
          .fn()
          .mockResolvedValueOnce({
            rows: [{ id: 'u2', name: 'Sarah Jenkins', email: 'nurse@elovira.dev', avatar: '', role: 'Nurse', status: 'active' }],
          })
          .mockResolvedValueOnce({ rows: [] }),
      };
      const repo = new WorkspaceRepository(dbService as never);
      const contacts = await repo.listChatContacts('system', false, false);
      expect(contacts[0].email).toBe('');

      await repo.listMessages('system', undefined, undefined, 'usr_caller');
      expect(dbService.query).toHaveBeenLastCalledWith(
        expect.stringContaining('sender_id = $2 OR recipient_id = $2'),
        ['system', 'usr_caller'],
        'system',
      );
    });
  });
});
