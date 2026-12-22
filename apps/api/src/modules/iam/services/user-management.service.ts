/**
 * @fileoverview User Management, Roles & Governance Administration Service
 * @module modules/iam/services/user-management.service
 * @description
 * Authoritative service managing organization user provisioning, role assignments,
 * dynamic permission matrix synchronization, and GDPR erasure requests.
 *
 * @enterprise-standard Clean Architecture / Single Responsibility
 */

import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Optional,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { PasswordService } from './password.service';
import { IamService } from '../iam.service';
import { AuthenticatedUser } from '../../../common/types/auth.types';
import { assertCallerCanAssignPermissions } from './iam-security.helpers';
import { SYSTEM_ROLE_ID_SET } from '../constants/system-roles';
import {
  buildPermissionMatrixFromGrants,
  extractCanonicalPermissionsFromMatrix,
  MatrixSectionState,
} from '../constants/permission-matrix-catalog';
import { CreateUserDto } from '../dtos/create-user.dto';
import { UpdateUserDto } from '../dtos/update-user.dto';
import {
  mapUserSummaryRow,
  RawUserSummaryRow,
  replaceUserRoleMemberships,
  resolveTenantRoleIds,
  splitFullName,
  UserSummary,
} from './user-management.helpers';

export type { UserSummary };

export interface PaginatedUsers {
  data: UserSummary[];
  total: number;
  page: number;
  limit: number;
}

export type PermissionModuleItem = MatrixSectionState['modules'][number];
export type PermissionSection = MatrixSectionState;

export interface DeletionRequestItem {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  requisitionDate: string;
  deleteRequestDate: string;
  status: 'Available' | 'Unavailable';
  reason?: string;
}

const USER_SUMMARY_SELECT = `
  SELECT
    u.id, u.email, u.first_name, u.last_name, u.status, u.tenant_id, u.created_at, u.updated_at,
    COALESCE(array_agg(DISTINCT r.name) FILTER (WHERE r.name IS NOT NULL), '{}') as roles,
    COALESCE(array_agg(DISTINCT r.id) FILTER (WHERE r.id IS NOT NULL), '{}') as role_ids,
    COALESCE(
      json_agg(
        DISTINCT jsonb_build_object(
          'id', r.id,
          'code', COALESCE(r.code, r.id),
          'name', r.name,
          'isSystem', COALESCE(r.is_system, false)
        )
      ) FILTER (WHERE r.id IS NOT NULL AND r.name IS NOT NULL),
      '[]'::json
    ) as role_details,
    COALESCE(array_agg(DISTINCT rp.permission) FILTER (WHERE rp.permission IS NOT NULL), '{}') as permissions
  FROM users u
  LEFT JOIN user_roles ur ON ur.user_id = u.id
  LEFT JOIN roles r ON r.id = ur.role_id AND r.deleted_at IS NULL
  LEFT JOIN role_permissions rp ON rp.role_id = r.id`;

@Injectable()
export class UserManagementService {
  private readonly logger = new Logger(UserManagementService.name);

  constructor(
    private readonly dbService: DatabaseService,
    private readonly passwordService: PasswordService,
    @Optional() private readonly iamService?: IamService,
  ) {}

  /** Retrieves paginated users scoped to the caller's tenant. */
  async listUsers(
    tenantId: string,
    page = 1,
    limit = 20,
    search?: string,
    callerIsSuperAdmin = false,
  ): Promise<PaginatedUsers> {
    const offset = (page - 1) * limit;
    let filterClause = `u.tenant_id = $1`;
    const params: (string | number)[] = [tenantId];

    if (!callerIsSuperAdmin) {
      filterClause += ` AND NOT EXISTS (SELECT 1 FROM user_roles ur_sa WHERE ur_sa.user_id = u.id AND ur_sa.role_id = 'role_superadmin')`;
    }
    if (search) {
      params.push(`%${search.trim().toLowerCase()}%`);
      filterClause += ` AND (LOWER(u.first_name) LIKE $${params.length} OR LOWER(u.last_name) LIKE $${params.length} OR LOWER(u.email) LIKE $${params.length})`;
    }

    const countRes = await this.dbService.query<{ total: string }>(
      `SELECT COUNT(u.id) as total FROM users u WHERE ${filterClause}`,
      params,
      tenantId,
    );
    const dataRes = await this.dbService.query<RawUserSummaryRow>(
      `${USER_SUMMARY_SELECT}
       WHERE ${filterClause}
       GROUP BY u.id, u.email, u.first_name, u.last_name, u.status, u.tenant_id, u.created_at, u.updated_at
       ORDER BY u.created_at DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset],
      tenantId,
    );

    return {
      data: dataRes.rows.map(mapUserSummaryRow),
      total: parseInt(countRes.rows[0]?.total || '0', 10),
      page,
      limit,
    };
  }

  /** Fetches a single user profile with assigned roles and resolved permissions. */
  async getUser(tenantId: string, userId: string, callerIsSuperAdmin = false): Promise<UserSummary> {
    const res = await this.dbService.query<RawUserSummaryRow>(
      `${USER_SUMMARY_SELECT}
       WHERE u.id = $1 AND u.tenant_id = $2
       GROUP BY u.id, u.email, u.first_name, u.last_name, u.status, u.tenant_id, u.created_at, u.updated_at
       LIMIT 1`,
      [userId, tenantId],
      tenantId,
    );
    const row = res.rows[0];
    if (!row) {
      throw new NotFoundException(`User '${userId}' not found`);
    }
    if (!callerIsSuperAdmin && (row.role_ids || []).includes('role_superadmin')) {
      throw new ForbiddenException('Access denied: insufficient privileges to view root administrator');
    }
    return mapUserSummaryRow(row);
  }

  /** Creates an organization user account and assigns one or more RBAC roles transactionally. */
  async createUser(
    tenantId: string,
    dto: CreateUserDto,
    callerIsSuperAdmin = false,
    actor?: AuthenticatedUser,
  ): Promise<UserSummary> {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.dbService.query<{ id: string }>(
      `SELECT id FROM users WHERE LOWER(email) = $1 AND tenant_id = $2 LIMIT 1`,
      [email, tenantId],
      tenantId,
    );
    if (existing.rows.length > 0) {
      throw new ConflictException(`User with email '${email}' already exists`);
    }

    const roleIds = await resolveTenantRoleIds(
      this.dbService,
      tenantId,
      dto.roles,
      callerIsSuperAdmin,
      actor,
    );
    const passwordHash = await this.passwordService.hashPassword(dto.password);
    const { firstName, lastName } = splitFullName(dto.fullName);
    const userId = `usr_${randomUUID().replace(/-/g, '').slice(0, 16)}`;
    const status = dto.isActive === false ? 'inactive' : 'active';
    const meta = roleIds.includes('role_superadmin') ? JSON.stringify({ isSuperAdmin: true }) : '{}';

    await this.dbService.transaction(async (client) => {
      await client.query(
        `INSERT INTO users (id, email, password_hash, first_name, last_name, status, failed_login_attempts, tenant_id, active_tenant_id, metadata)
         VALUES ($1, $2, $3, $4, $5, $6, 0, $7, $7, $8::jsonb)`,
        [userId, email, passwordHash, firstName, lastName, status, tenantId, meta],
      );
      await replaceUserRoleMemberships(client, userId, tenantId, roleIds);
    }, tenantId);

    await this.iamService?.invalidateTenantPermissions(tenantId, userId);
    this.logger.log(`[UserProvisioning] Created user ${email} (${userId}) with roles [${roleIds.join(', ')}]`);
    return this.getUser(tenantId, userId, true);
  }

  /** Updates a user's display profile, active status, password, and assigned RBAC roles. */
  async updateUser(
    tenantId: string,
    userId: string,
    dto: UpdateUserDto,
    actorId?: string,
    callerIsSuperAdmin = false,
    actor?: AuthenticatedUser,
  ): Promise<UserSummary> {
    const target = await this.getUser(tenantId, userId, callerIsSuperAdmin);
    if (actorId === userId && dto.isActive === false) {
      throw new BadRequestException('Cannot deactivate your own active administrator account');
    }

    const nextRoleIds = dto.roles
      ? await resolveTenantRoleIds(this.dbService, tenantId, dto.roles, callerIsSuperAdmin, actor)
      : undefined;
    if (nextRoleIds && target.roleIds.includes('role_superadmin') && !nextRoleIds.includes('role_superadmin') && actorId === userId) {
      throw new BadRequestException('Cannot remove SuperAdmin privileges from your own active account');
    }
    const passwordHash = dto.password ? await this.passwordService.hashPassword(dto.password) : undefined;
    const nameParts = dto.fullName ? splitFullName(dto.fullName) : undefined;

    await this.dbService.transaction(async (client) => {
      await client.query(
        `UPDATE users SET
           first_name = COALESCE($1, first_name),
           last_name = COALESCE($2, last_name),
           status = COALESCE($3, status),
           password_hash = COALESCE($4, password_hash),
           updated_at = NOW()
         WHERE id = $5 AND tenant_id = $6`,
        [
          nameParts?.firstName ?? null,
          nameParts?.lastName ?? null,
          dto.isActive === undefined ? null : dto.isActive ? 'active' : 'inactive',
          passwordHash ?? null,
          userId,
          tenantId,
        ],
      );
      if (dto.isActive !== undefined) {
        await client.query(`UPDATE user_tenant_memberships SET is_active = $3 WHERE user_id = $1 AND tenant_id = $2`, [userId, tenantId, dto.isActive]);
      }
      if (nextRoleIds) {
        await replaceUserRoleMemberships(client, userId, tenantId, nextRoleIds, true);
      }
    }, tenantId);

    if (dto.isActive === false || dto.password) {
      await this.iamService?.revokeAllMySessions(userId, tenantId);
    }
    await this.iamService?.invalidateTenantPermissions(tenantId, userId);
    return this.getUser(tenantId, userId, callerIsSuperAdmin);
  }

  /** Deletes a user (or deactivates with clinical audit preservation if referenced by FK records). */
  async deleteUser(
    tenantId: string,
    userId: string,
    actorId?: string,
    callerIsSuperAdmin = false,
  ): Promise<{ deleted: boolean; deactivated: boolean }> {
    if (actorId === userId) {
      throw new BadRequestException('Cannot delete your own active account');
    }
    const target = await this.getUser(tenantId, userId, callerIsSuperAdmin);
    if (target.roleIds.includes('role_superadmin')) {
      const adminsRes = await this.dbService.query<{ cnt: string }>(
        `SELECT COUNT(DISTINCT ur.user_id) AS cnt FROM user_roles ur WHERE ur.role_id = 'role_superadmin'`,
        [],
        tenantId,
      );
      if (parseInt(adminsRes.rows[0]?.cnt || '0', 10) <= 1) {
        throw new BadRequestException('Cannot remove the sole remaining root administrator account');
      }
    }

    try {
      await this.dbService.transaction(async (client) => {
        await client.query(`DELETE FROM user_roles WHERE user_id = $1 AND tenant_id = $2`, [userId, tenantId]);
        await client.query(`DELETE FROM user_tenant_memberships WHERE user_id = $1 AND tenant_id = $2`, [userId, tenantId]);
        await client.query(`DELETE FROM users WHERE id = $1 AND tenant_id = $2`, [userId, tenantId]);
      }, tenantId);
      await this.iamService?.revokeAllMySessions(userId, tenantId);
      await this.iamService?.invalidateTenantPermissions(tenantId, userId);
      return { deleted: true, deactivated: false };
    } catch (err: unknown) {
      if ((err as { code?: string })?.code !== '23503') throw err;
      await this.dbService.transaction(async (client) => {
        await client.query(`UPDATE users SET status = 'inactive', updated_at = NOW() WHERE id = $1 AND tenant_id = $2`, [userId, tenantId]);
        await client.query(`UPDATE user_tenant_memberships SET is_active = false WHERE user_id = $1 AND tenant_id = $2`, [userId, tenantId]);
      }, tenantId);
      await this.iamService?.revokeAllMySessions(userId, tenantId);
      await this.iamService?.invalidateTenantPermissions(tenantId, userId);
      return { deleted: false, deactivated: true };
    }
  }

  /** Updates a custom role's name, description, and permissions. */
  async updateRole(
    tenantId: string,
    roleId: string,
    name?: string,
    description?: string,
    permissions?: string[],
    callerIsSuperAdmin = false,
    actor?: AuthenticatedUser,
  ) {
    const roleRes = await this.dbService.query<{
      id: string;
      code: string | null;
      name: string;
      description: string | null;
      is_system: boolean;
      tenant_id: string;
    }>(
      `SELECT id, COALESCE(code, id) AS code, name, description, is_system, tenant_id FROM roles WHERE id = $1 LIMIT 1`,
      [roleId],
      tenantId,
    );
    const existing = roleRes.rows[0];
    if (!existing) throw new NotFoundException(`Role '${roleId}' not found`);
    if (!callerIsSuperAdmin && (existing.is_system || SYSTEM_ROLE_ID_SET.has(existing.id) || existing.tenant_id !== tenantId)) {
      throw new ForbiddenException('Access denied: system or cross-tenant roles cannot be modified');
    }
    if (permissions) {
      if (!callerIsSuperAdmin && permissions.some((p) => p === '*' || p.startsWith('tenancy:'))) {
        throw new ForbiddenException('Access denied: only root administrator may grant wildcard (*) permissions');
      }
      assertCallerCanAssignPermissions(actor, permissions);
    }
    const nextName = name?.trim() || existing.name;
    const nextDescription = description !== undefined ? description : existing.description || undefined;
    if (name?.trim() || description !== undefined) {
      await this.dbService.query(
        `UPDATE roles SET name = COALESCE($1, name), description = COALESCE($2, description), updated_at = NOW() WHERE id = $3`,
        [name?.trim() || null, description !== undefined ? description : null, roleId],
        tenantId,
      );
    }
    if (permissions && Array.isArray(permissions)) {
      await this.dbService.query(`DELETE FROM role_permissions WHERE role_id = $1`, [roleId], tenantId);
      for (const perm of permissions) {
        await this.dbService.query(
          `INSERT INTO role_permissions (role_id, permission, tenant_id) VALUES ($1, $2, $3) ON CONFLICT (role_id, permission) DO NOTHING`,
          [roleId, perm, tenantId],
          tenantId,
        );
      }
    }
    await this.iamService?.invalidateTenantPermissions(tenantId);
    return {
      id: roleId,
      code: existing.code || roleId,
      name: nextName,
      description: nextDescription,
      isSystem: Boolean(existing.is_system),
      permissions,
    };
  }

  /** Deletes a custom non-system role within caller tenant scope. */
  async deleteRole(tenantId: string, roleId: string, callerIsSuperAdmin = false): Promise<boolean> {
    const res = await this.dbService.query<{ is_system: boolean; tenant_id: string }>(
      `SELECT is_system, tenant_id FROM roles WHERE id = $1`,
      [roleId],
      tenantId,
    );
    if (res.rows.length === 0) throw new NotFoundException(`Role with ID '${roleId}' not found`);
    if (!callerIsSuperAdmin && res.rows[0].tenant_id !== tenantId) {
      throw new ForbiddenException('Access denied: cannot delete roles outside your organization');
    }
    if (res.rows[0].is_system || SYSTEM_ROLE_ID_SET.has(roleId)) {
      throw new BadRequestException('Cannot delete protected system role');
    }
    await this.dbService.query(`DELETE FROM roles WHERE id = $1`, [roleId], tenantId);
    await this.iamService?.invalidateTenantPermissions(tenantId);
    return true;
  }

  /** Generates the canonical 4-section module permissions matrix for a role. */
  async getRolePermissionsMatrix(
    tenantId: string,
    roleNameOrId: string,
    callerIsSuperAdmin = false,
  ): Promise<PermissionSection[]> {
    const roleRes = await this.dbService.query<{ id: string }>(
      `SELECT id FROM roles WHERE (id = $1 OR LOWER(name) = LOWER($1)) AND (tenant_id = $2 OR tenant_id = 'system') LIMIT 1`,
      [roleNameOrId, tenantId],
      tenantId,
    );
    const roleId = roleRes.rows[0]?.id;
    if (roleId === 'role_superadmin' && !callerIsSuperAdmin) {
      throw new ForbiddenException('Access denied: cannot inspect root administrator role matrix');
    }
    const permsRes = roleId
      ? await this.dbService.query<{ permission: string }>(`SELECT permission FROM role_permissions WHERE role_id = $1`, [roleId], tenantId)
      : { rows: [] };
    return buildPermissionMatrixFromGrants(permsRes.rows.map((p) => p.permission));
  }

  /** Persists modified module permissions matrix into PostgreSQL using canonical RBAC keys. */
  async saveRolePermissionsMatrix(
    tenantId: string,
    roleNameOrId: string,
    sections: PermissionSection[],
    callerIsSuperAdmin = false,
    actor?: AuthenticatedUser,
  ) {
    const roleRes = await this.dbService.query<{ id: string; is_system: boolean; tenant_id: string }>(
      `SELECT id, is_system, tenant_id FROM roles WHERE (id = $1 OR LOWER(name) = LOWER($1)) AND (tenant_id = $2 OR tenant_id = 'system') LIMIT 1`,
      [roleNameOrId, tenantId],
      tenantId,
    );
    const roleRow = roleRes.rows[0];
    if (!roleRow) throw new NotFoundException(`Role '${roleNameOrId}' not found`);
    if (roleRow.id === 'role_superadmin') {
      throw new BadRequestException('Root administrator role holds unrestricted wildcard (*) permissions across all modules');
    }
    if (!callerIsSuperAdmin && (roleRow.is_system || SYSTEM_ROLE_ID_SET.has(roleRow.id) || roleRow.tenant_id !== tenantId)) {
      throw new ForbiddenException('Access denied: system role permission matrices are managed at root level');
    }

    const rawPermissions = extractCanonicalPermissionsFromMatrix(sections);
    const uniquePermissions = callerIsSuperAdmin
      ? rawPermissions
      : rawPermissions.filter((perm) => perm !== '*' && !perm.startsWith('tenancy:'));
    assertCallerCanAssignPermissions(actor, uniquePermissions);

    await this.dbService.transaction(async (client) => {
      await client.query(`DELETE FROM role_permissions WHERE role_id = $1`, [roleRow.id]);
      for (const perm of uniquePermissions) {
        await client.query(
          `INSERT INTO role_permissions (role_id, permission, tenant_id) VALUES ($1, $2, $3) ON CONFLICT (role_id, permission) DO NOTHING`,
          [roleRow.id, perm, roleRow.tenant_id],
        );
      }
    }, tenantId);

    await this.iamService?.invalidateTenantPermissions(tenantId);
    return { roleId: roleRow.id, count: uniquePermissions.length, success: true };
  }

  /** Lists GDPR Subject Access / Account Deletion requests scoped to caller tenant. */
  async listDeletionRequests(tenantId: string, callerIsSuperAdmin = false): Promise<DeletionRequestItem[]> {
    const scopeSql = callerIsSuperAdmin ? `1=1` : `sar.tenant_id = $1`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT sar.id, sar.user_id, sar.status, sar.notes, sar.created_at, u.first_name, u.last_name, u.email, u.metadata
       FROM subject_access_requests sar LEFT JOIN users u ON u.id = sar.user_id
       WHERE sar.request_type = 'erasure_request' AND ${scopeSql} ORDER BY sar.created_at DESC`,
      callerIsSuperAdmin ? [] : [tenantId],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: String(r.id),
      userId: String(r.user_id || ''),
      userName: r.first_name ? `${r.first_name} ${r.last_name || ''}`.trim() : String(r.email || 'Registered User'),
      userAvatar: String((r.metadata as Record<string, unknown> | undefined)?.avatar || ''),
      requisitionDate: new Date(r.created_at as string).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      deleteRequestDate: new Date(new Date(r.created_at as string).getTime() + 172800000).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: r.status === 'pending' || r.status === 'processing' ? 'Available' : 'Unavailable',
      reason: String(r.notes || 'Account deletion requested by account owner'),
    }));
  }

  /** Creates a new account deletion request. */
  async createDeletionRequest(tenantId: string, userName: string, reason: string, userId?: string) {
    const id = `sar_del_${Date.now()}`;
    const targetUserId = userId || (await this.dbService.query<{ id: string }>(`SELECT id FROM users WHERE tenant_id = $1 LIMIT 1`, [tenantId], tenantId)).rows[0]?.id;
    await this.dbService.query(
      `INSERT INTO subject_access_requests (id, user_id, request_type, status, notes, tenant_id) VALUES ($1, $2, 'erasure_request', 'pending', $3, $4)`,
      [id, targetUserId || null, reason || `Deletion request for ${userName}`, tenantId],
      tenantId,
    );
    return { id, success: true };
  }

  /** Removes an account deletion request inside caller tenant scope. */
  async removeDeletionRequest(tenantId: string, id: string, callerIsSuperAdmin = false): Promise<boolean> {
    await this.dbService.query(
      callerIsSuperAdmin ? `DELETE FROM subject_access_requests WHERE id = $1` : `DELETE FROM subject_access_requests WHERE id = $1 AND tenant_id = $2`,
      callerIsSuperAdmin ? [id] : [id, tenantId],
      tenantId,
    );
    return true;
  }

  /** Verifies and modifies user password. */
  async changePassword(userId: string, currentPass: string, newPass: string, tenantId: string): Promise<boolean> {
    const res = await this.dbService.query<{ password_hash: string }>(
      `SELECT password_hash FROM users WHERE id = $1 AND tenant_id = $2`,
      [userId, tenantId],
      tenantId,
    );
    if (res.rows.length === 0) throw new NotFoundException('User not found');
    const isValid = await this.passwordService.verifyPassword(currentPass, res.rows[0].password_hash);
    if (!isValid) throw new BadRequestException('Current password does not match');
    const newHash = await this.passwordService.hashPassword(newPass);
    await this.dbService.query(
      `UPDATE users SET password_hash = $1, must_change_password = false, password_changed_at = NOW(), updated_at = NOW() WHERE id = $2`,
      [newHash, userId],
      tenantId,
    );
    await this.iamService?.revokeAllMySessions(userId, tenantId);
    await this.iamService?.invalidateTenantPermissions(tenantId, userId);
    return true;
  }
}
