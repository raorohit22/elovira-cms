/**
 * @fileoverview PostgreSQL Read Loaders for AuthorizationEngineService
 * @module modules/iam/services/authorization-store.helper
 */

import { PoolClient } from 'pg';
import {
  AbacPolicyRecord,
  BreakGlassSessionRecord,
  DataScope,
  PermissionDelegationRecord,
  ResourceRelationshipRecord,
  RoleInheritanceSpec,
  UserPermissionOverrideRecord,
} from '../types/authorization.types';

export interface ActiveScopedRoleRow {
  id: string;
  code: string;
  name: string;
  isSystem: boolean;
  landingRoute: string;
  priority: number;
  branchId: string | null;
  departmentId: string | null;
  validUntil: string | null;
}

/** Loads active time-windowed and branch-matched role assignments for a user. */
export async function loadActiveScopedRoles(
  client: PoolClient,
  userId: string,
  tenantId: string,
  branchId?: string,
): Promise<ActiveScopedRoleRow[]> {
  const res = await client.query<Record<string, unknown>>(
    `SELECT r.id, COALESCE(r.code, r.id) AS code, r.name, COALESCE(r.is_system, false) AS is_system,
            COALESCE(r.landing_route, '/') AS landing_route,
            COALESCE(r.priority, 100) AS priority,
            a.branch_id, a.department_id, a.valid_until
     FROM iam_user_role_assignments a
     JOIN roles r ON r.id = a.role_id
     WHERE a.tenant_id = $1 AND a.user_id = $2
       AND a.is_active = true
       AND r.is_active = true
       AND r.deleted_at IS NULL
       AND a.valid_from <= NOW()
       AND (a.valid_until IS NULL OR a.valid_until > NOW())
       AND ($3::text IS NULL OR a.branch_id IS NULL OR a.branch_id = $3)
     ORDER BY COALESCE(r.priority, 100) ASC, r.name ASC`,
    [tenantId, userId, branchId ?? null],
  );

  if (res.rows.length > 0) {
    return res.rows.map((row) => ({
      id: String(row.id),
      code: String(row.code || row.id),
      name: String(row.name),
      isSystem: Boolean(row.is_system),
      landingRoute: String(row.landing_route || '/'),
      priority: Number(row.priority ?? 100),
      branchId: row.branch_id ? String(row.branch_id) : null,
      departmentId: row.department_id ? String(row.department_id) : null,
      validUntil: row.valid_until ? new Date(String(row.valid_until)).toISOString() : null,
    }));
  }

  const hasAssignments = await client.query<{ total: number }>(
    `SELECT COUNT(*)::int AS total FROM iam_user_role_assignments WHERE tenant_id = $1 AND user_id = $2`,
    [tenantId, userId],
  );
  if (Number(hasAssignments.rows[0]?.total || 0) > 0) {
    return [];
  }

  const memRes = await client.query<Record<string, unknown>>(
    `SELECT r.id, COALESCE(r.code, r.id) AS code, r.name, COALESCE(r.is_system, false) AS is_system,
            COALESCE(r.landing_route, '/') AS landing_route,
            COALESCE(r.priority, 100) AS priority
     FROM user_tenant_memberships m
     JOIN roles r ON r.id = m.role_id
     WHERE m.tenant_id = $1 AND m.user_id = $2 AND m.is_active = true
       AND r.is_active = true AND r.deleted_at IS NULL
     ORDER BY m.is_default DESC, COALESCE(r.priority, 100) ASC, r.name ASC`,
    [tenantId, userId],
  );
  return memRes.rows.map((row) => ({
    id: String(row.id),
    code: String(row.code || row.id),
    name: String(row.name),
    isSystem: Boolean(row.is_system),
    landingRoute: String(row.landing_route || '/'),
    priority: Number(row.priority ?? 100),
    branchId: null,
    departmentId: null,
    validUntil: null,
  }));
}

export async function loadRolePermissionsMap(client: PoolClient, tenantId: string) {
  const res = await client.query<{ role_id: string; permission: string; data_scope: DataScope }>(
    `SELECT rp.role_id, rp.permission, COALESCE(rp.data_scope, 'TENANT') AS data_scope
     FROM role_permissions rp
     JOIN roles r ON r.id = rp.role_id
     WHERE (r.tenant_id = $1 OR r.tenant_id = 'system') AND r.deleted_at IS NULL`,
    [tenantId],
  );
  const directPermsByRole = new Map<string, string[]>();
  const scopeByPerm: Record<string, DataScope> = {};
  for (const row of res.rows) {
    const list = directPermsByRole.get(row.role_id) || [];
    list.push(row.permission);
    directPermsByRole.set(row.role_id, list);
    if (!scopeByPerm[row.permission]) {
      scopeByPerm[row.permission] = row.data_scope;
    }
  }
  return { directPermsByRole, scopeByPerm };
}

export async function loadInheritanceEdges(
  client: PoolClient,
  tenantId: string,
): Promise<RoleInheritanceSpec[]> {
  const res = await client.query<Record<string, unknown>>(
    `SELECT id, role_id, parent_role_id, inherit_mode, included_permissions, excluded_permissions
     FROM iam_role_inheritance WHERE tenant_id = $1 OR tenant_id = 'system'`,
    [tenantId],
  );
  return res.rows.map((r) => ({
    id: String(r.id),
    roleId: String(r.role_id),
    parentRoleId: String(r.parent_role_id),
    inheritMode: r.inherit_mode === 'SELECTED' ? 'SELECTED' : 'ALL',
    includedPermissions: (r.included_permissions as string[]) || [],
    excludedPermissions: (r.excluded_permissions as string[]) || [],
  }));
}

export async function loadActiveOverrides(
  client: PoolClient,
  userId: string,
  tenantId: string,
  branchId?: string,
): Promise<UserPermissionOverrideRecord[]> {
  const res = await client.query<Record<string, unknown>>(
    `SELECT * FROM iam_user_permission_overrides
     WHERE tenant_id = $1 AND user_id = $2 AND is_active = true
       AND valid_from <= NOW() AND (valid_until IS NULL OR valid_until > NOW())
       AND ($3::text IS NULL OR branch_id IS NULL OR branch_id = $3)`,
    [tenantId, userId, branchId ?? null],
  );
  return res.rows.map((r) => ({
    id: String(r.id),
    tenantId: String(r.tenant_id),
    userId: String(r.user_id),
    permission: String(r.permission),
    effect: r.effect === 'DENY' ? 'DENY' : 'ALLOW',
    dataScope: (r.data_scope as DataScope) || 'TENANT',
    branchId: r.branch_id ? String(r.branch_id) : null,
    departmentId: r.department_id ? String(r.department_id) : null,
    validFrom: String(r.valid_from),
    validUntil: r.valid_until ? String(r.valid_until) : null,
    reason: String(r.reason || ''),
    grantedBy: r.granted_by ? String(r.granted_by) : undefined,
    isActive: Boolean(r.is_active),
    createdAt: String(r.created_at),
  }));
}

export async function loadActiveDelegations(
  client: PoolClient,
  userId: string,
  tenantId: string,
  branchId?: string,
): Promise<PermissionDelegationRecord[]> {
  const res = await client.query<Record<string, unknown>>(
    `SELECT * FROM iam_permission_delegations
     WHERE tenant_id = $1 AND delegatee_user_id = $2 AND revoked_at IS NULL
       AND valid_from <= NOW() AND valid_until > NOW()
       AND ($3::text IS NULL OR branch_id IS NULL OR branch_id = $3)`,
    [tenantId, userId, branchId ?? null],
  );
  return res.rows.map((r) => ({
    id: String(r.id),
    tenantId: String(r.tenant_id),
    delegatorUserId: String(r.delegator_user_id),
    delegateeUserId: String(r.delegatee_user_id),
    permissions: (r.permissions as string[]) || [],
    branchId: r.branch_id ? String(r.branch_id) : null,
    departmentId: r.department_id ? String(r.department_id) : null,
    resourceType: r.resource_type ? String(r.resource_type) : null,
    resourceId: r.resource_id ? String(r.resource_id) : null,
    validFrom: String(r.valid_from),
    validUntil: String(r.valid_until),
    revokedAt: null,
    reason: String(r.reason || ''),
    createdAt: String(r.created_at),
  }));
}

export async function loadAbacPolicies(client: PoolClient, tenantId: string): Promise<AbacPolicyRecord[]> {
  const res = await client.query<Record<string, unknown>>(
    `SELECT * FROM iam_abac_policies WHERE tenant_id = $1 AND is_active = true ORDER BY priority ASC`,
    [tenantId],
  );
  return res.rows.map((r) => ({
    id: String(r.id),
    tenantId: String(r.tenant_id),
    name: String(r.name),
    description: r.description ? String(r.description) : undefined,
    effect: r.effect === 'DENY' ? 'DENY' : 'ALLOW',
    permissions: (r.permissions as string[]) || [],
    conditionExpr: (r.condition_expr as AbacPolicyRecord['conditionExpr']) || {},
    priority: Number(r.priority ?? 100),
    isActive: Boolean(r.is_active),
    createdAt: String(r.created_at),
  }));
}

export async function loadUserRelationships(
  client: PoolClient,
  tenantId: string,
  userId: string,
): Promise<ResourceRelationshipRecord[]> {
  const res = await client.query<Record<string, unknown>>(
    `SELECT rr.*
     FROM iam_resource_relationships rr
     WHERE rr.tenant_id = $1 AND rr.is_active = true
       AND (rr.valid_until IS NULL OR rr.valid_until > NOW())
       AND (
         (rr.subject_type = 'USER' AND rr.subject_id = $2)
         OR (rr.subject_type = 'PRACTITIONER' AND rr.subject_id IN (SELECT id FROM cln_practitioners WHERE tenant_id = $1 AND user_id = $2))
       )`,
    [tenantId, userId],
  );
  return res.rows.map((r) => ({
    id: String(r.id),
    tenantId: String(r.tenant_id),
    subjectType: String(r.subject_type) as ResourceRelationshipRecord['subjectType'],
    subjectId: String(r.subject_id),
    relation: String(r.relation),
    resourceType: String(r.resource_type),
    resourceId: String(r.resource_id),
    validFrom: String(r.valid_from),
    validUntil: r.valid_until ? String(r.valid_until) : null,
    isActive: Boolean(r.is_active),
    createdAt: String(r.created_at),
  }));
}

export async function loadActiveBreakGlass(
  client: PoolClient,
  tenantId: string,
  userId: string,
): Promise<BreakGlassSessionRecord[]> {
  const res = await client.query<Record<string, unknown>>(
    `SELECT * FROM cln_break_glass_sessions
     WHERE tenant_id = $1 AND user_id = $2 AND status = 'ACTIVE' AND revoked_at IS NULL AND expires_at > NOW()`,
    [tenantId, userId],
  );
  return res.rows.map((r) => ({
    id: String(r.id),
    tenantId: String(r.tenant_id),
    userId: String(r.user_id),
    patientId: String(r.patient_id),
    branchId: r.branch_id ? String(r.branch_id) : null,
    emergencyCategory: String(r.emergency_category),
    reason: String(r.reason),
    activatedAt: String(r.activated_at),
    expiresAt: String(r.expires_at),
    status: 'ACTIVE',
    reviewStatus: String(r.review_status) as BreakGlassSessionRecord['reviewStatus'],
  }));
}

/** Checks whether explicit scoped role rows exist for a user in this tenant (including inactive/expired). */
export async function hasScopedAssignmentsForUser(
  client: PoolClient,
  userId: string,
  tenantId: string,
): Promise<boolean> {
  const res = await client.query<{ total: number }>(
    `SELECT COUNT(*)::int AS total FROM iam_user_role_assignments WHERE tenant_id = $1 AND user_id = $2`,
    [tenantId, userId],
  );
  return Number(res.rows[0]?.total || 0) > 0;
}
