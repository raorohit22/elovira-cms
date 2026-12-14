/**
 * @fileoverview Comprehensive 12-Scenario Enterprise RBAC, ABAC, ReBAC, Delegation, Break-Glass & Tenant Boundary Suite
 * @module modules/iam/__tests__/enterprise-iam-scenarios.spec
 */

import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PoolClient } from 'pg';
import { TenantConsistencyGuard } from '../../../common/guards/tenant-consistency.guard';
import { RbacGuard } from '../../../common/guards/rbac.guard';
import { AuthenticatedUser } from '../../../common/types/auth.types';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { AuthorizationEngineService } from '../services/authorization-engine.service';
import { expandRoleInheritanceDag } from '../services/authorization-graph.helper';
import { assertCallerCanAssignPermissions } from '../services/iam-security.helpers';
import { OFFICIAL_SYSTEM_ROLES } from '../constants/system-roles';

function makeExecutionContext(
  user: AuthenticatedUser | null,
  headers: Record<string, string> = {},
): ExecutionContext {
  return {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => ({ user, headers }),
      getResponse: () => ({}),
      getNext: () => ({}),
    }),
  } as unknown as ExecutionContext;
}

describe('Enterprise IAM 12 Security & Workflow Scenarios', () => {
  const getRolePerms = (id: string) =>
    OFFICIAL_SYSTEM_ROLES.find((r) => r.id === id)?.permissions || [];

  const createEngine = (opts: {
    roles: Array<{ id: string; name: string; landing_route?: string; priority?: number; branch_id?: string | null; department_id?: string | null }>;
    rolePerms: Array<{ role_id: string; permission: string; data_scope?: string }>;
    inheritance?: Array<{ id: string; role_id: string; parent_role_id: string; inherit_mode: string; included_permissions?: string[]; excluded_permissions?: string[] }>;
    overrides?: Array<{ id: string; permission: string; effect: 'ALLOW' | 'DENY'; data_scope?: string }>;
    delegations?: Array<{ id: string; permissions: string[]; valid_until: string }>;
    relationships?: Array<{ id: string; subject_type: string; subject_id: string; relation: string; resource_type: string; resource_id: string }>;
    breakGlass?: Array<{ id: string; patient_id: string; expires_at: string; emergency_category: string }>;
  }) => {
    const mockClient = {
      query: jest.fn(async (sql: string) => {
        if (sql.includes('FROM iam_user_role_assignments a')) return { rows: opts.roles };
        if (sql.includes('FROM roles WHERE')) return { rows: opts.roles };
        if (sql.includes('FROM role_permissions rp')) {
          return { rows: opts.rolePerms.map((p) => ({ ...p, data_scope: p.data_scope || 'TENANT' })) };
        }
        if (sql.includes('FROM iam_role_inheritance')) return { rows: opts.inheritance || [] };
        if (sql.includes('FROM iam_user_permission_overrides')) {
          return {
            rows: (opts.overrides || []).map((o) => ({
              ...o,
              tenant_id: 'tenant_clinic',
              user_id: 'usr_test',
              data_scope: o.data_scope || 'TENANT',
              valid_from: new Date(Date.now() - 60_000).toISOString(),
              valid_until: null,
              reason: 'Approved policy exception',
              is_active: true,
              created_at: new Date().toISOString(),
            })),
          };
        }
        if (sql.includes('FROM iam_permission_delegations')) {
          return {
            rows: (opts.delegations || [])
              .filter((d) => new Date(d.valid_until).getTime() > Date.now())
              .map((d) => ({
                ...d,
                tenant_id: 'tenant_clinic',
                delegator_user_id: 'usr_admin',
                delegatee_user_id: 'usr_test',
                valid_from: new Date(Date.now() - 60_000).toISOString(),
                reason: 'Shift handover coverage',
                created_at: new Date().toISOString(),
              })),
          };
        }
        if (sql.includes('FROM iam_resource_relationships')) {
          return {
            rows: (opts.relationships || []).map((r) => ({
              ...r,
              tenant_id: 'tenant_clinic',
              valid_from: new Date().toISOString(),
              is_active: true,
              created_at: new Date().toISOString(),
            })),
          };
        }
        if (sql.includes('FROM cln_break_glass_sessions')) {
          return {
            rows: (opts.breakGlass || [])
              .filter((b) => new Date(b.expires_at).getTime() > Date.now())
              .map((b) => ({
                ...b,
                tenant_id: 'tenant_clinic',
                user_id: 'usr_test',
                reason: 'Emergency trauma chart access',
                activated_at: new Date().toISOString(),
                review_status: 'PENDING_REVIEW',
              })),
          };
        }
        return { rows: [] };
      }),
    } as unknown as PoolClient;

    const mockDb = {
      getPool: () => ({}),
      transaction: async <T>(fn: (client: PoolClient) => Promise<T>) => fn(mockClient),
    } as unknown as DatabaseService;

    return new AuthorizationEngineService(mockDb);
  };

  it('Scenario 1: Doctor accesses assigned patient via ReBAC and is blocked from unassigned patients', async () => {
    const engine = createEngine({
      roles: [{ id: 'role_doctor', name: 'Doctor', landing_route: '/doctor-dashboard' }],
      rolePerms: [{ role_id: 'role_doctor', permission: 'patients.patient.read', data_scope: 'ASSIGNED_PATIENTS' }],
      relationships: [{ id: 'rel_1', subject_type: 'USER', subject_id: 'usr_doc', relation: 'PRIMARY_DOCTOR', resource_type: 'PATIENT', resource_id: 'pat_101' }],
    });

    const assigned = await engine.evaluateAccess('tenant_clinic', { userId: 'usr_doc', permission: 'patients.patient.read', patientId: 'pat_101' });
    const unassigned = await engine.evaluateAccess('tenant_clinic', { userId: 'usr_doc', permission: 'patients.patient.read', patientId: 'pat_999' });
    expect(assigned.allowed).toBe(true);
    expect(unassigned.allowed).toBe(false);
    expect(unassigned.decisionCode).toBe('DENIED_SCOPE_OR_RELATIONSHIP');
  });

  it('Scenario 2: Receptionist registers patients but is blocked from clinical diagnosis mutations', () => {
    const reflector = { getAllAndOverride: jest.fn((key: string) => key === 'permissions' ? ['clinic:diagnoses:write'] : undefined) } as unknown as Reflector;
    const guard = new RbacGuard(reflector);
    const receptionist: AuthenticatedUser = {
      id: 'usr_rec',
      email: 'rec@elovira.dev',
      tenantId: 'tenant_clinic',
      roles: ['role_receptionist'],
      permissions: [...getRolePerms('role_receptionist')],
    };

    expect(() => guard.canActivate(makeExecutionContext(receptionist))).toThrow(ForbiddenException);
  });

  it('Scenarios 3 & 4: Clinic Manager inherits Receptionist and Senior Doctor inherits Doctor without wildcard escalation', () => {
    const exp = expandRoleInheritanceDag({
      directRoleIds: ['role_senior_doctor'],
      roleNames: new Map([
        ['role_senior_doctor', 'Senior Doctor'],
        ['role_doctor', 'Doctor'],
      ]),
      directPermsByRole: new Map([
        ['role_senior_doctor', ['clinical.encounter.sign']],
        ['role_doctor', [...getRolePerms('role_doctor'), '*']],
      ]),
      inheritanceEdges: [{ roleId: 'role_senior_doctor', parentRoleId: 'role_doctor', inheritMode: 'ALL', includedPermissions: [], excludedPermissions: [] }],
    });
    expect(exp.effectivePermissions).toContain('clinical.encounter.sign');
    expect(exp.effectivePermissions).toContain('clinic:prescriptions:*');
    expect(exp.effectivePermissions).not.toContain('*');

    const mgrExp = expandRoleInheritanceDag({
      directRoleIds: ['role_clinic_manager'],
      roleNames: new Map([
        ['role_clinic_manager', 'Clinic Manager'],
        ['role_receptionist', 'Receptionist'],
      ]),
      directPermsByRole: new Map([
        ['role_clinic_manager', ['clinic:branches:read']],
        ['role_receptionist', [...getRolePerms('role_receptionist')]],
      ]),
      inheritanceEdges: [{ roleId: 'role_clinic_manager', parentRoleId: 'role_receptionist', inheritMode: 'ALL', includedPermissions: [], excludedPermissions: [] }],
    });
    expect(mgrExp.effectivePermissions).toContain('clinic:appointments:*');
  });

  it('Scenario 5: Doctor receives explicit billing ALLOW exception while explicit DENY blocks delete', async () => {
    const engine = createEngine({
      roles: [{ id: 'role_doctor', name: 'Doctor' }],
      rolePerms: [{ role_id: 'role_doctor', permission: 'clinic:patients:*' }],
      overrides: [
        { id: 'ov_bill', permission: 'billing.invoice.read', effect: 'ALLOW' },
        { id: 'ov_del', permission: 'clinic:patients:delete', effect: 'DENY' },
      ],
    });
    const billRes = await engine.evaluateAccess('tenant_clinic', { userId: 'usr_doc', permission: 'billing.invoice.read' });
    const delRes = await engine.evaluateAccess('tenant_clinic', { userId: 'usr_doc', permission: 'clinic:patients:delete' });
    expect(billRes.allowed).toBe(true);
    expect(delRes.allowed).toBe(false);
    expect(delRes.decisionCode).toBe('DENIED_EXPLICIT_USER_OVERRIDE');
  });

  it('Scenario 6: Accountant accesses billing/GL but is strictly denied clinical documentation', async () => {
    const engine = createEngine({
      roles: [{ id: 'role_accountant', name: 'Accountant' }],
      rolePerms: [{ role_id: 'role_accountant', permission: 'billing.invoice.read' }, { role_id: 'role_accountant', permission: 'accounting:read' }],
    });
    expect((await engine.evaluateAccess('tenant_clinic', { userId: 'usr_acc', permission: 'billing.invoice.read' })).allowed).toBe(true);
    expect((await engine.evaluateAccess('tenant_clinic', { userId: 'usr_acc', permission: 'clinical.encounter.read' })).allowed).toBe(false);
  });

  it('Scenario 7 & 12: Branch Manager cross-branch access & cross-tenant header tampering are blocked with 403', async () => {
    const reflector = { getAllAndOverride: () => false } as unknown as Reflector;
    const tenantGuard = new TenantConsistencyGuard(reflector);
    const branchMgr: AuthenticatedUser = {
      id: 'usr_bm',
      email: 'bm@elovira.dev',
      tenantId: 'tenant_acme',
      roles: ['role_branch_manager'],
      permissions: ['clinic:patients:read'],
      allowedBranches: ['br_north'],
      isSuperAdmin: false,
    };

    expect(tenantGuard.canActivate(makeExecutionContext(branchMgr, { 'x-branch-id': 'br_north' }))).toBe(true);
    expect(() => tenantGuard.canActivate(makeExecutionContext(branchMgr, { 'x-branch-id': 'br_south' }))).toThrow(ForbiddenException);
    expect(() => tenantGuard.canActivate(makeExecutionContext(branchMgr, { 'x-tenant-id': 'tenant_other' }))).toThrow(ForbiddenException);
  });

  it('Scenarios 8 & 9: Organization Admin cannot escalate to SuperAdmin wildcard; SuperAdmin retains PLATFORM scope', async () => {
    const orgAdmin: AuthenticatedUser = {
      id: 'usr_org',
      email: 'org@elovira.dev',
      tenantId: 'tenant_acme',
      roles: ['role_org_admin'],
      permissions: [...getRolePerms('role_org_admin')],
      isSuperAdmin: false,
    };
    expect(() => assertCallerCanAssignPermissions(orgAdmin, ['tenancy:create'])).toThrow(ForbiddenException);
    expect(() => assertCallerCanAssignPermissions(orgAdmin, ['*'])).toThrow(ForbiddenException);

    const saEngine = createEngine({ roles: [{ id: 'role_superadmin', name: 'SuperAdmin' }], rolePerms: [] });
    const saRes = await saEngine.evaluateAccess('system', { userId: 'usr_sa', permission: 'platform.tenant.create' });
    expect(saRes.allowed).toBe(true);
    expect(saRes.decisionCode).toBe('ALLOWED_SUPERADMIN');
  });

  it('Scenario 10: Multi-role user combines Doctor + Clinic Manager effective grants dynamically', async () => {
    const profileEngine = createEngine({
      roles: [
        { id: 'role_doctor', name: 'Doctor', landing_route: '/doctor-dashboard', priority: 20 },
        { id: 'role_clinic_manager', name: 'Clinic Manager', landing_route: '/', priority: 50 },
      ],
      rolePerms: [
        { role_id: 'role_doctor', permission: 'clinical.encounter.sign' },
        { role_id: 'role_clinic_manager', permission: 'clinic:branches:write' },
      ],
    });
    const profile = await profileEngine.resolveEffectiveProfile('usr_multi', 'tenant_acme');
    expect(profile.effectivePermissions).toContain('clinical.encounter.sign');
    expect(profile.effectivePermissions).toContain('clinic:branches:write');
    expect(profile.landingRoute).toBe('/doctor-dashboard');
  });

  it('Scenario 11 & Break-Glass Expiry: Expired delegations and expired Break-Glass sessions fail closed', async () => {
    const expiredEngine = createEngine({
      roles: [{ id: 'role_doctor', name: 'Doctor' }],
      rolePerms: [{ role_id: 'role_doctor', permission: 'patients.patient.read', data_scope: 'ASSIGNED_PATIENTS' }],
      delegations: [{ id: 'del_old', permissions: ['billing.invoice.read'], valid_until: new Date(Date.now() - 3600_000).toISOString() }],
      breakGlass: [{ id: 'bg_old', patient_id: 'pat_55', expires_at: new Date(Date.now() - 60_000).toISOString(), emergency_category: 'CODE_BLUE' }],
    });

    const delDenied = await expiredEngine.evaluateAccess('tenant_clinic', { userId: 'usr_doc', permission: 'billing.invoice.read' });
    const bgDenied = await expiredEngine.evaluateAccess('tenant_clinic', { userId: 'usr_doc', permission: 'patients.patient.read', patientId: 'pat_55' });
    expect(delDenied.allowed).toBe(false);
    expect(bgDenied.allowed).toBe(false);
  });
});
