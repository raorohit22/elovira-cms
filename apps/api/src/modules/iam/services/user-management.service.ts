/**
 * @fileoverview User Management, Roles & Governance Administration Service
 * @module modules/iam/services/user-management.service
 * @description
 * High-cohesion service managing user profiles, role modifications,
 * granular permissions matrix, and GDPR erasure/deletion requests.
 *
 * @enterprise-standard Clean Architecture / Single Responsibility
 */

import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { PasswordService } from './password.service';

export interface UserSummary {
  id: string;
  email: string;
  fullName: string;
  roles: string[];
  permissions: string[];
  isActive: boolean;
  isSuperAdmin: boolean;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedUsers {
  data: UserSummary[];
  total: number;
  page: number;
  limit: number;
}

export interface PermissionModuleItem {
  id: string;
  module: string;
  create: boolean;
  edit: boolean;
  delete: boolean;
  view: boolean;
}

export interface PermissionSection {
  id: string;
  title: string;
  modules: PermissionModuleItem[];
}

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

@Injectable()
export class UserManagementService {
  private readonly logger = new Logger(UserManagementService.name);

  constructor(
    private readonly dbService: DatabaseService,
    private readonly passwordService: PasswordService,
  ) {}

  /**
   * Retrieves paginated users with assigned roles and permissions.
   */
  async listUsers(tenantId: string, page = 1, limit = 20, search?: string): Promise<PaginatedUsers> {
    const offset = (page - 1) * limit;
    let filterClause = `(u.tenant_id = $1 OR u.tenant_id = 'system')`;
    const params: (string | number)[] = [tenantId];

    if (search) {
      params.push(`%${search.trim().toLowerCase()}%`);
      filterClause += ` AND (LOWER(u.first_name) LIKE $${params.length} OR LOWER(u.last_name) LIKE $${params.length} OR LOWER(u.email) LIKE $${params.length})`;
    }

    const countRes = await this.dbService.query<{ total: string }>(
      `SELECT COUNT(u.id) as total FROM users u WHERE ${filterClause}`,
      params,
      tenantId,
    );
    const total = parseInt(countRes.rows[0]?.total || '0', 10);

    const dataRes = await this.dbService.query<any>(
      `SELECT 
         u.id, u.email, u.first_name, u.last_name, u.status, u.tenant_id, u.created_at, u.updated_at,
         COALESCE(array_agg(DISTINCT r.name) FILTER (WHERE r.name IS NOT NULL), '{}') as roles,
         COALESCE(array_agg(DISTINCT rp.permission) FILTER (WHERE rp.permission IS NOT NULL), '{}') as permissions
       FROM users u
       LEFT JOIN user_roles ur ON ur.user_id = u.id
       LEFT JOIN roles r ON r.id = ur.role_id
       LEFT JOIN role_permissions rp ON rp.role_id = r.id
       WHERE ${filterClause}
       GROUP BY u.id, u.email, u.first_name, u.last_name, u.status, u.tenant_id, u.created_at, u.updated_at
       ORDER BY u.created_at DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset],
      tenantId,
    );

    const data: UserSummary[] = dataRes.rows.map((r) => ({
      id: r.id,
      email: r.email,
      fullName: `${r.first_name} ${r.last_name}`,
      roles: r.roles || [],
      permissions: r.permissions || [],
      isActive: r.status === 'active',
      isSuperAdmin: (r.roles || []).includes('SuperAdmin'),
      tenantId: r.tenant_id,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));

    return { data, total, page, limit };
  }

  /**
   * Updates an existing role's name, description, and permissions.
   */
  async updateRole(tenantId: string, roleId: string, name?: string, description?: string, permissions?: string[]) {
    if (name) {
      await this.dbService.query(
        `UPDATE roles SET name = $1, description = COALESCE($2, description), updated_at = NOW()
         WHERE id = $3 AND (tenant_id = $4 OR tenant_id = 'system')`,
        [name, description || null, roleId, tenantId],
        tenantId,
      );
    }

    if (permissions && Array.isArray(permissions)) {
      await this.dbService.query(`DELETE FROM role_permissions WHERE role_id = $1`, [roleId], tenantId);
      for (const perm of permissions) {
        await this.dbService.query(
          `INSERT INTO role_permissions (role_id, permission, tenant_id)
           VALUES ($1, $2, $3)
           ON CONFLICT (role_id, permission) DO NOTHING`,
          [roleId, perm, tenantId],
          tenantId,
        );
      }
    }

    return { id: roleId, name, description, permissions };
  }

  /**
   * Deletes a custom non-system role.
   */
  async deleteRole(tenantId: string, roleId: string): Promise<boolean> {
    const res = await this.dbService.query<{ is_system: boolean }>(
      `SELECT is_system FROM roles WHERE id = $1 AND (tenant_id = $2 OR tenant_id = 'system')`,
      [roleId, tenantId],
      tenantId,
    );

    if (res.rows.length === 0) {
      throw new NotFoundException(`Role with ID '${roleId}' not found`);
    }

    if (res.rows[0].is_system) {
      throw new BadRequestException(`Cannot delete protected system role`);
    }

    await this.dbService.query(`DELETE FROM roles WHERE id = $1`, [roleId], tenantId);
    return true;
  }

  /**
   * Generates the 4-section granular permissions matrix for a role.
   */
  async getRolePermissionsMatrix(tenantId: string, roleNameOrId: string): Promise<PermissionSection[]> {
    const roleRes = await this.dbService.query<{ id: string; name: string }>(
      `SELECT id, name FROM roles WHERE (id = $1 OR LOWER(name) = LOWER($1)) AND (tenant_id = $2 OR tenant_id = 'system') LIMIT 1`,
      [roleNameOrId, tenantId],
      tenantId,
    );

    const role = roleRes.rows[0];
    const roleId = role?.id;

    const permsRes = roleId
      ? await this.dbService.query<{ permission: string }>(
          `SELECT permission FROM role_permissions WHERE role_id = $1`,
          [roleId],
          tenantId,
        )
      : { rows: [] };

    const activePerms = new Set(permsRes.rows.map((p) => p.permission));
    const isSuper = activePerms.has('*');

    const check = (prefix: string, act: string) => {
      if (isSuper || activePerms.has('*') || activePerms.has(`${prefix}:*`) || activePerms.has(`${prefix}:${act}`)) {
        return true;
      }
      const domain = prefix.split(':')[0];
      if (activePerms.has(`${domain}:*`)) return true;
      if (act === 'view' && activePerms.has(`${prefix}:read`)) return true;
      if ((act === 'create' || act === 'edit' || act === 'delete') && activePerms.has(`${prefix}:write`)) return true;
      return false;
    };

    return [
      {
        id: 'clinic',
        title: 'Clinic',
        modules: [
          { id: 'doctors', module: 'Doctors', create: check('clinic:doctors', 'create'), edit: check('clinic:doctors', 'edit'), delete: check('clinic:doctors', 'delete'), view: check('clinic:doctors', 'view') },
          { id: 'patients', module: 'Patients', create: check('clinic:patients', 'create'), edit: check('clinic:patients', 'edit'), delete: check('clinic:patients', 'delete'), view: check('clinic:patients', 'view') },
          { id: 'appointments', module: 'Appointments', create: check('clinic:appointments', 'create'), edit: check('clinic:appointments', 'edit'), delete: check('clinic:appointments', 'delete'), view: check('clinic:appointments', 'view') },
          { id: 'locations', module: 'Locations', create: check('clinic:locations', 'create'), edit: check('clinic:locations', 'edit'), delete: check('clinic:locations', 'delete'), view: check('clinic:locations', 'view') },
          { id: 'visits', module: 'Visits', create: check('clinic:visits', 'create'), edit: check('clinic:visits', 'edit'), delete: check('clinic:visits', 'delete'), view: check('clinic:visits', 'view') },
          { id: 'invoices', module: 'Invoices', create: check('clinic:invoices', 'create'), edit: check('clinic:invoices', 'edit'), delete: check('clinic:invoices', 'delete'), view: check('clinic:invoices', 'view') },
        ],
      },
      {
        id: 'hrm',
        title: 'Hrm',
        modules: [
          { id: 'staffs', module: 'Staffs', create: check('hrm:staffs', 'create'), edit: check('hrm:staffs', 'edit'), delete: check('hrm:staffs', 'delete'), view: check('hrm:staffs', 'view') },
          { id: 'departments', module: 'Departments', create: check('hrm:departments', 'create'), edit: check('hrm:departments', 'edit'), delete: check('hrm:departments', 'delete'), view: check('hrm:departments', 'view') },
          { id: 'designation', module: 'Designation', create: check('hrm:designations', 'create'), edit: check('hrm:designations', 'edit'), delete: check('hrm:designations', 'delete'), view: check('hrm:designations', 'view') },
          { id: 'attendance', module: 'Attendance', create: check('hrm:attendance', 'create'), edit: check('hrm:attendance', 'edit'), delete: check('hrm:attendance', 'delete'), view: check('hrm:attendance', 'view') },
          { id: 'holidays', module: 'Holidays', create: check('hrm:holidays', 'create'), edit: check('hrm:holidays', 'edit'), delete: check('hrm:holidays', 'delete'), view: check('hrm:holidays', 'view') },
          { id: 'leaves', module: 'Leaves', create: check('hrm:leaves', 'create'), edit: check('hrm:leaves', 'edit'), delete: check('hrm:leaves', 'delete'), view: check('hrm:leaves', 'view') },
          { id: 'payroll', module: 'Payroll', create: check('hrm:payroll', 'create'), edit: check('hrm:payroll', 'edit'), delete: check('hrm:payroll', 'delete'), view: check('hrm:payroll', 'view') },
        ],
      },
      {
        id: 'finance',
        title: 'Finance & Accounts',
        modules: [
          { id: 'expenses', module: 'Expenses', create: check('finance:expenses', 'create'), edit: check('finance:expenses', 'edit'), delete: check('finance:expenses', 'delete'), view: check('finance:expenses', 'view') },
          { id: 'income', module: 'Income', create: check('finance:income', 'create'), edit: check('finance:income', 'edit'), delete: check('finance:income', 'delete'), view: check('finance:income', 'view') },
          { id: 'transactions', module: 'Transactions', create: check('finance:transactions', 'create'), edit: check('finance:transactions', 'edit'), delete: check('finance:transactions', 'delete'), view: check('finance:transactions', 'view') },
        ],
      },
      {
        id: 'administration',
        title: 'Administration',
        modules: [
          { id: 'reports', module: 'Reports', create: check('admin:reports', 'create'), edit: check('admin:reports', 'edit'), delete: check('admin:reports', 'delete'), view: check('admin:reports', 'view') },
        ],
      },
    ];
  }

  /**
   * Persists modified permissions matrix for a role into PostgreSQL.
   */
  async saveRolePermissionsMatrix(tenantId: string, roleNameOrId: string, sections: PermissionSection[]) {
    const roleRes = await this.dbService.query<{ id: string }>(
      `SELECT id FROM roles WHERE (id = $1 OR LOWER(name) = LOWER($1)) AND (tenant_id = $2 OR tenant_id = 'system') LIMIT 1`,
      [roleNameOrId, tenantId],
      tenantId,
    );

    if (roleRes.rows.length === 0) {
      throw new NotFoundException(`Role '${roleNameOrId}' not found`);
    }

    const roleId = roleRes.rows[0].id;
    const permissionsToSave: string[] = [];

    for (const section of sections) {
      for (const mod of section.modules) {
        if (mod.create) permissionsToSave.push(`${section.id}:${mod.id}:create`);
        if (mod.edit) permissionsToSave.push(`${section.id}:${mod.id}:edit`);
        if (mod.delete) permissionsToSave.push(`${section.id}:${mod.id}:delete`);
        if (mod.view) {
          permissionsToSave.push(`${section.id}:${mod.id}:view`, `${section.id}:${mod.id}:read`);
        }
        if (mod.create || mod.edit || mod.delete) {
          permissionsToSave.push(`${section.id}:${mod.id}:write`);
        }
      }
    }

    const uniquePermissions = Array.from(new Set(permissionsToSave));
    await this.dbService.query(`DELETE FROM role_permissions WHERE role_id = $1`, [roleId], tenantId);

    for (const perm of uniquePermissions) {
      await this.dbService.query(
        `INSERT INTO role_permissions (role_id, permission, tenant_id)
         VALUES ($1, $2, $3)
         ON CONFLICT (role_id, permission) DO NOTHING`,
        [roleId, perm, tenantId],
        tenantId,
      );
    }

    return { roleId, count: permissionsToSave.length, success: true };
  }

  /**
   * Lists GDPR Subject Access Requests / Account Deletion requests.
   */
  async listDeletionRequests(tenantId: string): Promise<DeletionRequestItem[]> {
    const res = await this.dbService.query<any>(
      `SELECT 
         sar.id, sar.user_id, sar.status, sar.notes, sar.created_at,
         u.first_name, u.last_name, u.email, u.metadata
       FROM subject_access_requests sar
       LEFT JOIN users u ON u.id = sar.user_id
       WHERE sar.request_type = 'erasure_request' AND (sar.tenant_id = $1 OR sar.tenant_id = 'system')
       ORDER BY sar.created_at DESC`,
      [tenantId],
      tenantId,
    );

    return res.rows.map((r) => ({
      id: r.id,
      userId: r.user_id,
      userName: r.first_name ? `${r.first_name} ${r.last_name}` : (r.email || 'Registered User'),
      userAvatar: (r.metadata as Record<string, unknown> | undefined)?.avatar as string || '',
      requisitionDate: new Date(r.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      deleteRequestDate: new Date(new Date(r.created_at).getTime() + 86400000 * 2).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: r.status === 'pending' || r.status === 'processing' ? 'Available' : 'Unavailable',
      reason: r.notes || 'Account deletion requested by account owner',
    }));
  }

  /**
   * Creates a new account deletion request.
   */
  async createDeletionRequest(tenantId: string, userName: string, reason: string, userId?: string): Promise<{ id: string; success: boolean }> {
    const id = `sar_del_${Date.now()}`;
    const targetUserId = userId || (
      await this.dbService.query<{ id: string }>(`SELECT id FROM users WHERE tenant_id = $1 LIMIT 1`, [tenantId], tenantId)
    ).rows[0]?.id;
    await this.dbService.query(
      `INSERT INTO subject_access_requests (id, user_id, request_type, status, notes, tenant_id)
       VALUES ($1, $2, 'erasure_request', 'pending', $3, $4)`,
      [id, targetUserId || null, reason || `Deletion request for ${userName}`, tenantId],
      tenantId,
    );
    return { id, success: true };
  }

  /**
   * Updates or removes an account deletion request.
   */
  async removeDeletionRequest(tenantId: string, id: string): Promise<boolean> {
    await this.dbService.query(
      `DELETE FROM subject_access_requests WHERE id = $1 AND (tenant_id = $2 OR tenant_id = 'system')`,
      [id, tenantId],
      tenantId,
    );
    return true;
  }

  /**
   * Verifies and modifies user password.
   */
  async changePassword(userId: string, currentPass: string, newPass: string, tenantId: string): Promise<boolean> {
    const res = await this.dbService.query<{ password_hash: string }>(
      `SELECT password_hash FROM users WHERE id = $1 AND (tenant_id = $2 OR tenant_id = 'system')`,
      [userId, tenantId],
      tenantId,
    );

    if (res.rows.length === 0) {
      throw new NotFoundException('User not found');
    }

    const isValid = await this.passwordService.verifyPassword(currentPass, res.rows[0].password_hash);
    if (!isValid) {
      throw new BadRequestException('Current password does not match');
    }

    const newHash = await this.passwordService.hashPassword(newPass);
    await this.dbService.query(
      `UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2`,
      [newHash, userId],
      tenantId,
    );

    return true;
  }
}
