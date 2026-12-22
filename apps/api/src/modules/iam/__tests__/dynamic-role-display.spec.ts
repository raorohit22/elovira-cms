/**
 * @fileoverview Enterprise Verification Tests for Dynamic DB Role Display Metadata
 * @module modules/iam/__tests__/dynamic-role-display.spec
 */

import { ConfigService } from '@nestjs/config';
import { IamRepository } from '../repositories/iam.repository';
import { IamService } from '../iam.service';
import { PasswordService } from '../services/password.service';
import { TokenService } from '../services/token.service';
import { UserManagementService } from '../services/user-management.service';
import { expandRoleInheritanceDag } from '../services/authorization-graph.helper';
import { AuthorizationEngineService } from '../services/authorization-engine.service';
import { SecurityIpPolicyRepository } from '../../security-ops/repositories/security-ip-policy.repository';
import { WorkspaceRepository } from '../../../apps/clinic/modules/workspace/workspace.repository';
import { HrmAssetsRepository } from '../../../apps/clinic/repositories/hrm-assets.repository';
import { AccessGovernanceService } from '../services/access-governance.service';
import { RedisService } from '../../../infrastructure/redis/redis.service';

function makeTokenService(): TokenService {
  const cfg = new ConfigService({
    app: {
      jwt: {
        secret: 'dynamic-role-test-secret-key-min-32-chars!!',
        expiresIn: '15m',
        refreshExpiresIn: '7d',
      },
    },
  });
  return new TokenService(cfg);
}

function makeRedisMock(): RedisService {
  return {
    get: jest.fn().mockResolvedValue(null),
    set: jest.fn().mockResolvedValue(undefined),
    del: jest.fn().mockResolvedValue(undefined),
    incr: jest.fn().mockResolvedValue(1),
    expire: jest.fn().mockResolvedValue(undefined),
  } as unknown as RedisService;
}

describe('Dynamic Database Role Name Display Architecture', () => {
  it('hydrates authoritative roleDetails (id, code, name, isSystem) from PostgreSQL roles without hardcoded maps', async () => {
    const mockClient = {
      query: jest.fn(async (sql: string) => {
        if (sql.includes('SET LOCAL')) return { rows: [] };
        if (sql.includes('FROM users u')) {
          return {
            rows: [
              {
                id: 'usr_clinic_mgr',
                email: 'mgr@elovira.dev',
                password_hash: '$hash',
                first_name: 'Maya',
                last_name: 'Patel',
                status: 'active',
                effective_tenant_id: 'tenant_clinic',
                tenant_id: 'tenant_clinic',
                metadata: {},
                created_at: new Date(),
                updated_at: new Date(),
              },
            ],
          };
        }
        if (sql.includes('FROM user_tenant_memberships m')) {
          return {
            rows: [
              {
                tenant_id: 'tenant_clinic',
                tenant_name: 'Apex Outpatient Clinic',
                role_id: 'role_a1b2c3d4',
                role_code: 'role_clinic_manager',
                role_name: 'Clinic Manager',
                role_is_system: false,
                is_default: true,
              },
              {
                tenant_id: 'tenant_clinic',
                tenant_name: 'Apex Outpatient Clinic',
                role_id: 'role_doctor',
                role_code: 'role_doctor',
                role_name: 'Doctor',
                role_is_system: true,
                is_default: false,
              },
            ],
          };
        }
        if (sql.includes('FROM role_permissions')) {
          return { rows: [{ permission: 'clinic:patients:read' }] };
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
    const hydrated = await repo.loadUserByLookup({ userId: 'usr_clinic_mgr' }, 'tenant_clinic');

    expect(hydrated?.roles).toEqual(['role_a1b2c3d4', 'role_doctor']);
    expect(hydrated?.roleDetails).toEqual([
      {
        id: 'role_a1b2c3d4',
        code: 'role_clinic_manager',
        name: 'Clinic Manager',
        isSystem: false,
      },
      {
        id: 'role_doctor',
        code: 'role_doctor',
        name: 'Doctor',
        isSystem: true,
      },
    ]);
  });

  it('creates custom roles dynamically with internal code while returning DB names through register, assignRole, and validateToken', async () => {
    const iam = new IamService(new PasswordService(), makeTokenService(), makeRedisMock());

    const reg = await iam.register({
      email: 'root@elovira.dev',
      password: 'Password123!',
      fullName: 'System SuperAdmin',
      tenantId: 'system',
    });

    expect(reg.user.roles).toEqual(['role_superadmin']);
    expect(reg.user.roleDetails).toEqual([
      { id: 'role_superadmin', code: 'role_superadmin', name: 'SuperAdmin', isSystem: true },
    ]);

    const billingRole = await iam.createRole(
      {
        name: 'Billing Executive',
        description: 'Handles invoicing and tariff reconciliation',
        permissions: ['billing.invoice.read', 'billing.invoice.create'],
      },
      'system',
      {
        id: reg.user.id,
        email: reg.user.email,
        tenantId: 'system',
        roles: ['role_superadmin'],
        permissions: ['*'],
        isSuperAdmin: true,
      },
    );

    expect(billingRole.name).toBe('Billing Executive');
    expect(billingRole.code).toBe('role_billing_executive');
    expect(billingRole.id.startsWith('role_')).toBe(true);

    const assigned = await iam.assignRoleToUser(reg.user.id, billingRole.id);
    expect(assigned.roles).toContain(billingRole.id);
    expect(assigned.roleDetails?.map((r) => r.name)).toContain('Billing Executive');

    const verified = await iam.validateToken(reg.accessToken);
    expect(verified?.roleDetails?.map((r) => r.name)).toContain('SuperAdmin');
  });

  it('updates dynamic role display names while keeping internal role ID and code intact', async () => {
    const updatedQueries: Array<{ sql: string; params: unknown[] }> = [];
    const dbService = {
      query: jest.fn(async (sql: string, params: unknown[]) => {
        updatedQueries.push({ sql, params });
        if (sql.includes('SELECT id, COALESCE(code, id) AS code')) {
          return {
            rows: [
              {
                id: 'role_custom_99',
                code: 'role_clinic_manager',
                name: 'Clinic Manager',
                description: 'Branch lead',
                is_system: false,
                tenant_id: 'system',
              },
            ],
          };
        }
        return { rows: [] };
      }),
    };

    const userMgmt = new UserManagementService(dbService as never, new PasswordService());
    const result = await userMgmt.updateRole(
      'system',
      'role_custom_99',
      'Operations Director',
      'Updated branch operations lead',
      undefined,
      true,
    );

    expect(result).toEqual({
      id: 'role_custom_99',
      code: 'role_clinic_manager',
      name: 'Operations Director',
      description: 'Updated branch operations lead',
      isSystem: false,
      permissions: undefined,
    });
    expect(updatedQueries.some((q) => q.sql.includes('UPDATE roles SET name'))).toBe(true);
  });

  it('exposes DB role names and human-readable inheritance chains in AuthorizationEngine evaluation', async () => {
    const dag = expandRoleInheritanceDag({
      directRoleIds: ['role_cm'],
      roleNames: new Map([
        ['role_cm', 'Clinic Manager'],
        ['role_receptionist', 'Receptionist'],
      ]),
      directPermsByRole: new Map([
        ['role_cm', ['clinic:staff:read']],
        ['role_receptionist', ['clinic:appointments:write']],
      ]),
      inheritanceEdges: [
        {
          roleId: 'role_cm',
          parentRoleId: 'role_receptionist',
          inheritMode: 'ALL',
          includedPermissions: [],
          excludedPermissions: [],
        },
      ],
    });

    expect(dag.inheritanceChain).toEqual(['role_cm->role_receptionist']);
    expect(dag.inheritanceChainNames).toEqual(['Clinic Manager -> Receptionist']);

    const engine = new AuthorizationEngineService();
    jest.spyOn(engine, 'resolveEffectiveProfile').mockResolvedValue({
      userId: 'usr_cm',
      tenantId: 'system',
      roles: [
        {
          id: 'role_cm',
          code: 'role_clinic_manager',
          name: 'Clinic Manager',
          isSystem: false,
          landingRoute: '/',
          priority: 20,
        },
      ],
      landingRoute: '/',
      effectivePermissions: ['clinic:appointments:write'],
      deniedPermissions: [],
      permissionScopes: { 'clinic:appointments:write': 'TENANT' },
      inheritanceSources: { 'clinic:appointments:write': ['Inherited: Receptionist'] },
      allowedBranches: ['*'],
      allowedDepartments: ['*'],
      activeDelegations: [],
    });

    const decision = await engine.evaluateAccess('system', {
      userId: 'usr_cm',
      permission: 'clinic:appointments:write',
    });

    expect(decision.matchedRoles).toEqual(['role_cm']);
    expect(decision.matchedRoleNames).toEqual(['Clinic Manager']);
    expect(decision.inheritanceChainNames).toEqual(['Inherited: Receptionist']);
  });

  it('attaches authoritative DB roleNames onto SecurityAccessPolicy records', async () => {
    const dbService = {
      getPool: () => ({}),
      query: jest.fn(async (sql: string) => {
        if (sql.includes('FROM security_access_policies')) {
          return {
            rows: [
              {
                id: 'secpol_1',
                tenant_id: 'system',
                name: 'Clinic Manager Network Guard',
                description: null,
                effect: 'allow',
                priority: 100,
                is_enabled: true,
                roles: ['role_org_admin', 'role_custom_mgr'],
                department_ids: [],
                branch_ids: [],
                user_ids: [],
                trusted_network_ids: [],
                ip_cidrs: ['10.0.0.0/8'],
                require_trusted_device: false,
                allowed_days: [1, 2, 3, 4, 5],
                allowed_start_time: null,
                allowed_end_time: null,
                timezone: 'UTC',
                created_by: 'usr_admin',
                approved_by: null,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              },
            ],
          };
        }
        if (sql.includes('FROM roles')) {
          return {
            rows: [
              { id: 'role_org_admin', code: 'role_org_admin', name: 'Admin' },
              { id: 'role_custom_mgr', code: 'role_clinic_manager', name: 'Clinic Manager' },
            ],
          };
        }
        return { rows: [] };
      }),
    };

    const policyRepo = new SecurityIpPolicyRepository(dbService as never);
    const policies = await policyRepo.listPolicies('system');

    expect(policies).toHaveLength(1);
    expect(policies[0].roles).toEqual(['role_org_admin', 'role_custom_mgr']);
    expect(policies[0].roleNames).toEqual(['Admin', 'Clinic Manager']);
  });

  it('resolves DB role display names in HRM Staff creation, Workspace messages/contacts, and IAM Audit logs', async () => {
    const queries: Array<{ sql: string; params?: unknown[] }> = [];
    const mockDb = {
      query: jest.fn(async (sql: string, params?: unknown[]) => {
        queries.push({ sql, params });
        if (sql.includes('SELECT name FROM roles')) {
          return { rows: [{ name: 'Clinic Manager' }] };
        }
        if (sql.includes('SELECT id FROM hr_departments')) {
          return { rows: [{ id: 'dep_administration' }] };
        }
        if (sql.includes('INSERT INTO hr_employees')) {
          return { rows: [{ id: 'emp_1', role_name: params?.[9] }] };
        }
        if (sql.includes('INSERT INTO contacts')) {
          return { rows: [{ id: 'cnt_1', role: params?.[6] }] };
        }
        if (sql.includes('FROM iam_authorization_audit_logs')) {
          return {
            rows: [
              {
                id: 'authlog_1',
                event_type: 'ROLE_UPDATED',
                target_type: 'ROLE',
                target_id: 'role_cm01',
                target_role_name: 'Clinic Manager',
              },
            ],
          };
        }
        return { rows: [] };
      }),
    };

    const hrmRepo = new HrmAssetsRepository(mockDb as never);
    const createdStaff = await hrmRepo.createStaff('system', {
      name: 'Maya Patel',
      email: 'maya@elovira.dev',
      role: 'role_cm01',
    });
    expect(createdStaff.role_name).toBe('Clinic Manager');

    const workspaceRepo = new WorkspaceRepository(mockDb as never);
    const createdContact = await workspaceRepo.createContact('system', {
      name: 'Maya Patel',
      email: 'maya@elovira.dev',
      role: 'role_cm01',
    });
    expect(createdContact.role).toBe('Clinic Manager');

    const governance = new AccessGovernanceService(mockDb as never, {} as never);
    const logs = await governance.listAuditLogs('system', 20);
    expect(logs[0].target_role_name).toBe('Clinic Manager');
  });
});
