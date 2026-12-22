/**
 * @fileoverview Helper functions for User Management & Role Provisioning
 * @module modules/iam/services/user-management.helpers
 * @description
 * Pure mapping, validation, role lookup, and transactional membership sync helpers
 * used by `UserManagementService` to enforce least-privilege RBAC and keep methods concise.
 */

import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PoolClient } from 'pg';
import type { RoleSummaryDto } from '@elovira/contracts';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { AuthenticatedUser } from '../../../common/types/auth.types';
import { assertCallerCanAssignPermissions } from './iam-security.helpers';

export interface UserSummary {
  id: string;
  email: string;
  fullName: string;
  roles: string[];
  roleIds: string[];
  roleDetails?: RoleSummaryDto[];
  permissions: string[];
  isActive: boolean;
  isSuperAdmin: boolean;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

export interface RawUserSummaryRow {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  status: string;
  tenant_id: string;
  created_at: string;
  updated_at: string;
  roles: string[] | null;
  role_ids: string[] | null;
  role_details?: RoleSummaryDto[] | null;
  permissions: string[] | null;
}

/** Splits a user's display name into first and last name columns cleanly. */
export function splitFullName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return { firstName: 'Clinic', lastName: 'User' };
  }
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' '),
  };
}

/** Maps an aggregated database user row into the public API `UserSummary` contract. */
export function mapUserSummaryRow(row: RawUserSummaryRow): UserSummary {
  const roleDetails = Array.isArray(row.role_details) ? row.role_details : [];
  const roles = row.roles || roleDetails.map((d) => d.name).filter(Boolean);
  const roleIds = row.role_ids || roleDetails.map((d) => d.id).filter(Boolean);
  return {
    id: row.id,
    email: row.email,
    fullName: `${row.first_name || ''} ${row.last_name || ''}`.trim() || row.email,
    roles,
    roleIds,
    roleDetails,
    permissions: row.permissions || [],
    isActive: row.status === 'active',
    isSuperAdmin: roleIds.includes('role_superadmin') || roles.includes('SuperAdmin'),
    tenantId: row.tenant_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Resolves supplied role IDs or display names inside the caller's tenant scope
 * and blocks non-SuperAdmins from escalating into `role_superadmin`.
 */
export async function resolveTenantRoleIds(
  dbService: DatabaseService,
  tenantId: string,
  roleInputs: readonly string[] | undefined,
  callerIsSuperAdmin: boolean,
  actor?: AuthenticatedUser,
): Promise<string[]> {
  const cleaned = Array.from(
    new Set((roleInputs || []).map((item) => item.trim()).filter(Boolean)),
  );
  if (cleaned.length === 0) {
    return ['role_member'];
  }

  const lowerNames = cleaned.map((item) => item.toLowerCase());
  const res = await dbService.query<{ id: string; name: string }>(
    `SELECT id, name FROM roles
     WHERE (id = ANY($1::text[]) OR LOWER(name) = ANY($2::text[]))
       AND (tenant_id = $3 OR tenant_id = 'system')`,
    [cleaned, lowerNames, tenantId],
    tenantId,
  );

  const byId = new Map<string, string>();
  const byLowerName = new Map<string, string>();
  for (const row of res.rows) {
    byId.set(row.id, row.id);
    byLowerName.set(row.name.toLowerCase(), row.id);
  }

  const resolved: string[] = [];
  for (const input of cleaned) {
    const matchedId = byId.get(input) || byLowerName.get(input.toLowerCase());
    if (!matchedId) {
      throw new BadRequestException(`Assigned role '${input}' does not exist in this organization`);
    }
    if (!callerIsSuperAdmin && matchedId === 'role_superadmin') {
      throw new ForbiddenException('Access denied: only a root administrator may assign the SuperAdmin role');
    }
    resolved.push(matchedId);
  }

  const uniqueRoleIds = Array.from(new Set(resolved));
  if (actor && !actor.isSuperAdmin && uniqueRoleIds.length > 0) {
    const permRes = await dbService.query<{ permission: string }>(
      `SELECT DISTINCT permission FROM role_permissions WHERE role_id = ANY($1::text[])`,
      [uniqueRoleIds],
      tenantId,
    );
    assertCallerCanAssignPermissions(
      actor,
      permRes.rows.map((r) => r.permission),
    );
  }

  return uniqueRoleIds;
}

/**
 * Replaces both `user_roles` and `user_tenant_memberships` for a user within a tenant
 * so JWT login hydration (`IamRepository.hydrateUser`) and list queries stay 100% consistent.
 */
export async function replaceUserRoleMemberships(
  client: PoolClient,
  userId: string,
  tenantId: string,
  roleIds: readonly string[],
  syncSuperAdminMetadata = false,
): Promise<void> {
  await client.query(
    `DELETE FROM user_roles WHERE user_id = $1 AND tenant_id = $2`,
    [userId, tenantId],
  );
  await client.query(
    `DELETE FROM user_tenant_memberships WHERE user_id = $1 AND tenant_id = $2`,
    [userId, tenantId],
  );

  for (let i = 0; i < roleIds.length; i += 1) {
    const roleId = roleIds[i];
    await client.query(
      `INSERT INTO user_roles (user_id, role_id, tenant_id)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, role_id) DO NOTHING`,
      [userId, roleId, tenantId],
    );

    const membershipId = `utm_${randomUUID().replace(/-/g, '').slice(0, 16)}`;
    await client.query(
      `INSERT INTO user_tenant_memberships (id, user_id, tenant_id, role_id, is_default, is_active)
       VALUES ($1, $2, $3, $4, $5, true)
       ON CONFLICT (user_id, tenant_id, role_id) DO NOTHING`,
      [membershipId, userId, tenantId, roleId, i === 0],
    );
  }

  if (syncSuperAdminMetadata) {
    const hasSuperAdmin = roleIds.includes('role_superadmin');
    await client.query(
      `UPDATE users
       SET metadata = jsonb_set(COALESCE(metadata, '{}'::jsonb), '{isSuperAdmin}', to_jsonb($2::boolean))
       WHERE id = $1`,
      [userId, hasSuperAdmin],
    );
  }
}
