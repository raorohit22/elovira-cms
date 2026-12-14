/**
 * @fileoverview Unit & Policy Verification Tests for Enterprise RBAC + ABAC + ReBAC Engine
 * @module modules/iam/__tests__/authorization-engine.spec
 */

import { PoolClient } from 'pg';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import {
  hasAllPermissions,
  hasAnyPermission,
  matchesPermissionPattern,
} from '../../../common/utils/permission-matcher';
import {
  evaluateAbacPolicies,
  evaluateScopeAndRelationships,
  expandRoleInheritanceDag,
  resolveLandingRouteFromRoles,
  wouldInheritanceCreateCycle,
} from '../services/authorization-graph.helper';
import { AuthorizationEngineService } from '../services/authorization-engine.service';
import { AbacPolicyRecord, BreakGlassSessionRecord } from '../types/authorization.types';

describe('Enterprise Authorization Engine (RBAC + DAG Inheritance + ABAC + ReBAC + Break-Glass)', () => {
  describe('Canonical & Legacy Permission Matching + Explicit DENY', () => {
    it('bridges canonical dot tokens with legacy colon controller permissions safely', () => {
      const granted = ['patients.patient.read', 'billing.invoice.create'];
      expect(matchesPermissionPattern(granted, 'clinic:patients:read')).toBe(true);
      expect(matchesPermissionPattern(granted, 'clinic:invoices:write')).toBe(true);
      expect(matchesPermissionPattern(granted, 'clinic:prescriptions:write')).toBe(false);
    });

    it('enforces explicit namespace boundaries on wildcard grants', () => {
      const granted = ['clinic:patients:*', 'patients.patient.*'];
      expect(matchesPermissionPattern(granted, 'clinic:patients:read')).toBe(true);
      expect(matchesPermissionPattern(granted, 'clinic:patients-archive:read')).toBe(false);
      expect(matchesPermissionPattern(granted, 'patients.patient_notes.read')).toBe(false);
    });

    it('short-circuits wildcard ALLOW when an explicit DENY exists', () => {
      const granted = new Set(['clinic:*', 'billing.invoice.*']);
      const denied = new Set(['billing.invoice.refund', 'clinic:patients:delete']);
      expect(hasAllPermissions(granted, ['clinic:patients:read'], denied)).toBe(true);
      expect(hasAllPermissions(granted, ['billing:refund:write'], denied)).toBe(false);
      expect(hasAllPermissions(granted, ['clinic:patients:delete'], denied)).toBe(false);
      expect(hasAnyPermission(granted, ['clinic:patients:delete', 'clinic:appointments:read'], denied)).toBe(true);
    });
  });

  describe('Controlled Role Inheritance DAG', () => {
    it('rejects direct and transitive inheritance cycles', () => {
      const edges = [
        { roleId: 'role_senior_doc', parentRoleId: 'role_doctor' },
        { roleId: 'role_chief_med', parentRoleId: 'role_senior_doc' },
      ];
      expect(wouldInheritanceCreateCycle('role_clinic_mgr', ['role_receptionist'], edges)).toBe(false);
      expect(wouldInheritanceCreateCycle('role_doctor', ['role_senior_doc'], edges)).toBe(true);
      expect(wouldInheritanceCreateCycle('role_doctor', ['role_chief_med'], edges)).toBe(true);
    });

    it('expands ALL/SELECTED inheritance and strips tenant/platform escalation wildcards', () => {
      const res = expandRoleInheritanceDag({
        directRoleIds: ['role_senior_doc'],
        roleNames: new Map([
          ['role_senior_doc', 'Senior Doctor'],
          ['role_doctor', 'Doctor'],
        ]),
        directPermsByRole: new Map([
          ['role_senior_doc', ['clinical.encounter.sign']],
          ['role_doctor', ['clinical.encounter.read', 'platform.tenant.create', '*']],
        ]),
        inheritanceEdges: [
          {
            roleId: 'role_senior_doc',
            parentRoleId: 'role_doctor',
            inheritMode: 'ALL',
            includedPermissions: [],
            excludedPermissions: [],
          },
        ],
      });

      expect(res.effectivePermissions).toContain('clinical.encounter.sign');
      expect(res.effectivePermissions).toContain('clinical.encounter.read');
      expect(res.effectivePermissions).not.toContain('*');
      expect(res.effectivePermissions).not.toContain('platform.tenant.create');
      expect(res.inheritanceSources['clinical.encounter.read']).toContain('Inherited: Doctor');
    });

    it('resolves role-specific landing routes by ascending priority', () => {
      const route = resolveLandingRouteFromRoles([
        { landingRoute: '/nurse-dashboard', priority: 40 },
        { landingRoute: '/doctor-dashboard', priority: 20 },
      ]);
      expect(route).toBe('/doctor-dashboard');
    });
  });

  describe('ABAC, ReBAC Data Scopes, and Clinical Break-Glass', () => {
    it('evaluates priority-sorted ABAC DENY policies against status and time windows', () => {
      const policies: AbacPolicyRecord[] = [
        {
          id: 'pol_closed_encounter',
          tenantId: 'system',
          name: 'Block signed/closed encounter mutation',
          effect: 'DENY',
          permissions: ['clinical.encounter.update'],
          conditionExpr: { blockedStatuses: ['CLOSED', 'LOCKED'] },
          priority: 10,
          isActive: true,
          createdAt: new Date().toISOString(),
        },
      ];
      expect(
        evaluateAbacPolicies(policies, {
          userId: 'usr_doc',
          permission: 'clinical.encounter.update',
          resourceStatus: 'CLOSED',
        })?.id,
      ).toBe('pol_closed_encounter');
      expect(
        evaluateAbacPolicies(policies, {
          userId: 'usr_doc',
          permission: 'clinical.encounter.update',
          resourceStatus: 'OPEN',
        }),
      ).toBeNull();
    });

    it('enforces branch & patient relationships while permitting time-limited Break-Glass clinical reads only', () => {
      const activeBg: BreakGlassSessionRecord = {
        id: 'bg_1',
        tenantId: 'system',
        userId: 'usr_doc_2',
        patientId: 'pat_icu_9',
        emergencyCategory: 'CODE_BLUE',
        reason: 'Emergency trauma resuscitation',
        activatedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        status: 'ACTIVE',
        reviewStatus: 'PENDING_REVIEW',
      };

      const branchDenied = evaluateScopeAndRelationships(
        'ASSIGNED_BRANCHES',
        { userId: 'usr_bm', permission: 'clinic:patients:read', branchId: 'br_west' },
        {
          userId: 'usr_bm',
          allowedBranches: ['br_east'],
          allowedDepartments: ['*'],
          relationships: [],
          breakGlassSessions: [],
        },
      );
      expect(branchDenied.allowed).toBe(false);

      const bgRead = evaluateScopeAndRelationships(
        'ASSIGNED_PATIENTS',
        { userId: 'usr_doc_2', permission: 'patients.patient.read', patientId: 'pat_icu_9' },
        {
          userId: 'usr_doc_2',
          allowedBranches: ['*'],
          allowedDepartments: ['*'],
          relationships: [],
          breakGlassSessions: [activeBg],
        },
      );
      expect(bgRead.allowed).toBe(true);
      expect(bgRead.breakGlassSessionId).toBe('bg_1');

      const bgBillingBlocked = evaluateScopeAndRelationships(
        'ASSIGNED_PATIENTS',
        { userId: 'usr_doc_2', permission: 'billing.invoice.read', patientId: 'pat_icu_9' },
        {
          userId: 'usr_doc_2',
          allowedBranches: ['*'],
          allowedDepartments: ['*'],
          relationships: [],
          breakGlassSessions: [activeBg],
        },
      );
      expect(bgBillingBlocked.allowed).toBe(false);
    });
  });

  describe('AuthorizationEngineService End-to-End Evaluation', () => {
    it('enforces explicit user DENY overrides and supports active vs missing delegations', async () => {
      const mockClient = {
        query: jest.fn(async (sql: string) => {
          if (sql.includes('FROM iam_user_role_assignments a')) {
            return {
              rows: [
                {
                  id: 'role_doctor',
                  name: 'Doctor',
                  landing_route: '/doctor-dashboard',
                  priority: 20,
                  branch_id: null,
                  department_id: null,
                  valid_until: null,
                },
              ],
            };
          }
          if (sql.includes('FROM roles WHERE')) {
            return { rows: [{ id: 'role_doctor', name: 'Doctor' }] };
          }
          if (sql.includes('FROM role_permissions rp')) {
            return {
              rows: [
                { role_id: 'role_doctor', permission: 'patients.patient.read', data_scope: 'TENANT' },
                { role_id: 'role_doctor', permission: 'clinical.prescription.create', data_scope: 'TENANT' },
              ],
            };
          }
          if (sql.includes('FROM iam_user_permission_overrides')) {
            return {
              rows: [
                {
                  id: 'ov_deny_rx',
                  tenant_id: 'system',
                  user_id: 'usr_doc_1',
                  permission: 'clinical.prescription.create',
                  effect: 'DENY',
                  data_scope: 'TENANT',
                  valid_from: new Date().toISOString(),
                  valid_until: null,
                  reason: 'Suspended prescribing authority pending renewal',
                  is_active: true,
                  created_at: new Date().toISOString(),
                },
              ],
            };
          }
          if (sql.includes('FROM iam_permission_delegations')) {
            return {
              rows: [
                {
                  id: 'del_billing_1',
                  tenant_id: 'system',
                  delegator_user_id: 'usr_admin',
                  delegatee_user_id: 'usr_doc_1',
                  permissions: ['billing.invoice.read'],
                  valid_from: new Date().toISOString(),
                  valid_until: new Date(Date.now() + 3600_000).toISOString(),
                  reason: 'Weekend duty coverage',
                  created_at: new Date().toISOString(),
                },
              ],
            };
          }
          return { rows: [] };
        }),
      } as unknown as PoolClient;

      const mockDb = {
        getPool: () => ({}),
        transaction: async <T>(fn: (client: PoolClient) => Promise<T>) => fn(mockClient),
      } as unknown as DatabaseService;

      const engine = new AuthorizationEngineService(mockDb);

      const deniedRx = await engine.evaluateAccess('system', {
        userId: 'usr_doc_1',
        permission: 'clinical.prescription.create',
      });
      expect(deniedRx.allowed).toBe(false);
      expect(deniedRx.decisionCode).toBe('DENIED_EXPLICIT_USER_OVERRIDE');

      const allowedDelegated = await engine.evaluateAccess('system', {
        userId: 'usr_doc_1',
        permission: 'billing.invoice.read',
      });
      expect(allowedDelegated.allowed).toBe(true);
      expect(allowedDelegated.decisionCode).toBe('ALLOWED_DELEGATION');
    });
  });
});
