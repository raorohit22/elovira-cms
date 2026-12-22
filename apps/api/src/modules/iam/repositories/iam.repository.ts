/**
 * @fileoverview IAM PostgreSQL Persistence Repository
 * @module modules/iam/repositories/iam.repository
 * @description
 * Authoritative PostgreSQL queries for IAM users, roles, permissions, multi-tenant
 * memberships (`user_tenant_memberships`), and self-service patient profile links.
 */

import { Injectable, Logger, Optional } from '@nestjs/common';
import { PoolClient } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import { RoleSummaryDto } from '@elovira/contracts';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { sanitizeSelfProfileMetadata } from '../services/iam-security.helpers';

export interface TenantMembershipSummary {
  tenantId: string;
  tenantName: string;
  roles: string[];
  roleDetails?: RoleSummaryDto[];
  isDefault: boolean;
}

export interface PersistedUserRecord {
  id: string;
  email: string;
  passwordHash: string;
  firstName?: string;
  lastName?: string;
  fullName: string;
  tenantId: string;
  roles: string[];
  roleDetails?: RoleSummaryDto[];
  permissions: string[];
  isSuperAdmin: boolean;
  isActive: boolean;
  patientId?: string;
  patientMrn?: string;
  deniedPermissions?: string[];
  allowedBranches?: string[];
  allowedDepartments?: string[];
  landingRoute?: string;
  profile?: Record<string, unknown>;
  availableTenants: TenantMembershipSummary[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PersistedRoleRecord {
  id: string;
  code?: string;
  name: string;
  description?: string;
  isSystem?: boolean;
  tenantId: string;
  permissions: string[];
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class IamRepository {
  private readonly logger = new Logger(IamRepository.name);

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  /** Indicates whether a live PostgreSQL pool is initialized. */
  isAvailable(): boolean {
    return Boolean(this.dbService?.getPool?.());
  }

  /** Runs cross-tenant IAM identity/membership queries inside an explicit local RLS bypass transaction. */
  private async withIamBypass<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
    return this.dbService!.transaction(async (client) => {
      await client.query("SET LOCAL app.bypass_rls = 'on';");
      return work(client);
    });
  }

  /** Checks whether any user exists with the given case-insensitive email. */
  async findUserIdByEmail(email: string): Promise<string | null> {
    return this.withIamBypass(async (client) => {
      const res = await client.query<{ id: string }>(
        `SELECT id FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`,
        [email],
      );
      return res.rows[0]?.id || null;
    });
  }

  /** Returns total number of user rows in PostgreSQL (used only on empty initial bootstrap). */
  async countAllUsers(): Promise<number> {
    return this.withIamBypass(async (client) => {
      const res = await client.query<{ total: string }>(`SELECT COUNT(*)::int AS total FROM users`);
      return Number(res.rows[0]?.total || 0);
    });
  }

  /** Checks if an organization tenant exists and is active. */
  async findActiveTenantById(tenantId: string): Promise<{ id: string; isActive: boolean } | null> {
    return this.withIamBypass(async (client) => {
      const res = await client.query<{ id: string; is_active: boolean }>(
        `SELECT id, is_active FROM tenants WHERE id = $1 LIMIT 1`,
        [tenantId],
      );
      if (res.rows.length === 0) return null;
      return { id: String(res.rows[0].id), isActive: Boolean(res.rows[0].is_active) };
    });
  }

  /** Persists a newly registered user along with role and membership rows. */
  async createUserWithMembership(user: PersistedUserRecord, allowCreateTenant = false): Promise<void> {
    const nameParts = (user.fullName || 'User').trim().split(/\s+/);
    const firstName = nameParts[0] || 'User';
    const lastName = nameParts.slice(1).join(' ') || '';

    await this.dbService!.transaction(async (client) => {
      await client.query("SET LOCAL app.bypass_rls = 'on';");
      await client.query(`SELECT set_config('app.current_tenant_id', $1, true)`, [user.tenantId]);

      if (allowCreateTenant) {
        await client.query(
          `INSERT INTO tenants (id, name, slug, plan, is_active, created_at, updated_at)
           VALUES ($1, $2, $3, 'standard', true, NOW(), NOW())
           ON CONFLICT (id) DO NOTHING`,
          [user.tenantId, user.tenantId, user.tenantId.toLowerCase()],
        );
      }

      await client.query(
        `INSERT INTO users (id, email, password_hash, first_name, last_name, status, failed_login_attempts, tenant_id, active_tenant_id, metadata, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, 'active', 0, $6, $6, $7, $8, $9)`,
        [
          user.id,
          user.email,
          user.passwordHash,
          firstName,
          lastName,
          user.tenantId,
          JSON.stringify({ isSuperAdmin: user.isSuperAdmin }),
          user.createdAt,
          user.updatedAt,
        ],
      );

      for (const roleId of user.roles) {
        await client.query(
          `INSERT INTO roles (id, name, description, is_system, tenant_id)
           VALUES ($1, $1, 'System role', true, 'system')
           ON CONFLICT (id) DO NOTHING`,
          [roleId],
        );

        await client.query(
          `INSERT INTO user_roles (user_id, role_id, tenant_id)
           VALUES ($1, $2, $3)
           ON CONFLICT (user_id, role_id) DO NOTHING`,
          [user.id, roleId, user.tenantId],
        );

        const membershipId = `utm_${uuidv4().replace(/-/g, '').slice(0, 16)}`;
        await client.query(
          `INSERT INTO user_tenant_memberships (id, user_id, tenant_id, role_id, is_default, is_active)
           VALUES ($1, $2, $3, $4, true, true)
           ON CONFLICT (user_id, tenant_id, role_id) DO NOTHING`,
          [membershipId, user.id, user.tenantId, roleId],
        );
      }
    }, user.tenantId);
  }

  /** Loads an authoritative user record by email or ID for their active (or specified) tenant. */
  async loadUserByLookup(
    lookup: { email?: string; userId?: string },
    targetTenantId?: string,
  ): Promise<PersistedUserRecord | null> {
    const whereClause = lookup.email ? `LOWER(u.email) = LOWER($1)` : `u.id = $1`;
    const param = lookup.email || lookup.userId || '';

    return this.withIamBypass(async (client) => {
      const res = await client.query<Record<string, unknown>>(
        `SELECT u.id, u.email, u.password_hash, u.first_name, u.last_name, u.status,
                COALESCE(u.active_tenant_id, u.tenant_id) AS effective_tenant_id,
                u.tenant_id, u.metadata, u.created_at, u.updated_at
         FROM users u
         WHERE ${whereClause}
         LIMIT 1`,
        [param],
      );

      if (res.rows.length === 0) return null;
      const row = res.rows[0];
      const activeTenant = targetTenantId || String(row.effective_tenant_id || row.tenant_id);
      return this.hydrateUser(client, row, activeTenant);
    });
  }

  /** Hydrates roles, permissions, memberships, and linked patient ID for a DB user row. */
  private async hydrateUser(
    client: PoolClient,
    row: Record<string, unknown>,
    activeTenantId: string,
  ): Promise<PersistedUserRecord> {
    const userId = String(row.id);
    const meta = (row.metadata as Record<string, unknown>) || {};

    const membershipsRes = await client.query<Record<string, unknown>>(
      `SELECT m.tenant_id, COALESCE(t.name, m.tenant_id) AS tenant_name, m.role_id, m.is_default,
              COALESCE(r.code, r.id) AS role_code, r.name AS role_name, COALESCE(r.is_system, false) AS role_is_system
       FROM user_tenant_memberships m
       LEFT JOIN tenants t ON t.id = m.tenant_id
       LEFT JOIN roles r ON r.id = m.role_id AND r.deleted_at IS NULL
       WHERE m.user_id = $1 AND m.is_active = true
       ORDER BY m.is_default DESC, COALESCE(r.priority, 100) ASC, r.name ASC`,
      [userId],
    );

    const membershipsMap = new Map<string, TenantMembershipSummary>();
    for (const m of membershipsRes.rows) {
      const tid = String(m.tenant_id);
      const roleId = String(m.role_id);
      const existing = membershipsMap.get(tid) || {
        tenantId: tid,
        tenantName: String(m.tenant_name),
        roles: [],
        roleDetails: [],
        isDefault: Boolean(m.is_default),
      };
      if (!existing.roles.includes(roleId)) {
        existing.roles.push(roleId);
      }
      if (m.role_name && !existing.roleDetails?.some((rd) => rd.id === roleId)) {
        existing.roleDetails = existing.roleDetails || [];
        existing.roleDetails.push({
          id: roleId,
          code: String(m.role_code || roleId),
          name: String(m.role_name),
          isSystem: Boolean(m.role_is_system),
        });
      }
      membershipsMap.set(tid, existing);
    }

    if (membershipsMap.size === 0) {
      // Only fall back to legacy user_roles if the user has zero rows in user_tenant_memberships.
      // Explicitly deactivated memberships (`is_active = false`) must never fall back to user_roles.
      const totalMemRes = await client.query<{ total: number }>(
        `SELECT COUNT(*)::int AS total FROM user_tenant_memberships WHERE user_id = $1`,
        [userId],
      );
      if (Number(totalMemRes.rows[0]?.total || 0) === 0) {
        const roleRes = await client.query<Record<string, unknown>>(
          `SELECT ur.role_id, ur.tenant_id, COALESCE(r.code, r.id) AS role_code, r.name AS role_name, COALESCE(r.is_system, false) AS role_is_system
           FROM user_roles ur
           LEFT JOIN roles r ON r.id = ur.role_id AND r.deleted_at IS NULL
           WHERE ur.user_id = $1
           ORDER BY COALESCE(r.priority, 100) ASC, r.name ASC`,
          [userId],
        );
        const legacyRoles = roleRes.rows.map((r) => String(r.role_id));
        const legacyRoleDetails: RoleSummaryDto[] = roleRes.rows
          .filter((r) => Boolean(r.role_name))
          .map((r) => ({
            id: String(r.role_id),
            code: String(r.role_code || r.role_id),
            name: String(r.role_name),
            isSystem: Boolean(r.role_is_system),
          }));
        const fallbackTid = String(row.tenant_id);
        membershipsMap.set(fallbackTid, {
          tenantId: fallbackTid,
          tenantName: fallbackTid,
          roles: legacyRoles,
          roleDetails: legacyRoleDetails,
          isDefault: true,
        });
      }
    }

    const activeMembership = membershipsMap.get(activeTenantId);
    const roles = activeMembership?.roles || [];
    const roleDetails = activeMembership?.roleDetails || [];
    // Derive SuperAdmin strictly from authoritative role assignments — never untrusted JSONB flags.
    const isSuperAdmin = roles.includes('role_superadmin');

    let permissions: string[] = isSuperAdmin ? ['*'] : [];
    if (!isSuperAdmin && roles.length > 0) {
      const permRes = await client.query<{ permission: string }>(
        `SELECT DISTINCT permission FROM role_permissions WHERE role_id = ANY($1)`,
        [roles],
      );
      permissions = permRes.rows.map((r) => r.permission);
    }

    // Tenant-scoped patient lookup (never relies on IAM bypass)
    const patRes = await this.dbService!.query<{ id: string; mrn: string }>(
      `SELECT id, mrn FROM cln_patients WHERE tenant_id = $1 AND user_id = $2 LIMIT 1`,
      [activeTenantId, userId],
      activeTenantId,
    ).catch(() => ({ rows: [] as Array<{ id: string; mrn: string }> }));

    const patient = patRes.rows[0];
    return {
      id: userId,
      email: String(row.email),
      passwordHash: String(row.password_hash),
      firstName: row.first_name ? String(row.first_name) : '',
      lastName: row.last_name ? String(row.last_name) : '',
      fullName: `${row.first_name || ''} ${row.last_name || ''}`.trim() || String(row.email),
      tenantId: activeTenantId,
      roles,
      roleDetails,
      permissions,
      isSuperAdmin,
      isActive: row.status === 'active',
      patientId: patient?.id,
      patientMrn: patient?.mrn,
      profile: meta,
      availableTenants: Array.from(membershipsMap.values()),
      createdAt: new Date(row.created_at as string),
      updatedAt: new Date(row.updated_at as string),
    };
  }

  /** Persists active_tenant_id when a multi-tenant member switches workspace. */
  async switchActiveTenant(userId: string, targetTenantId: string): Promise<boolean> {
    return this.withIamBypass(async (client) => {
      const checkRes = await client.query<{ tenant_id: string }>(
        `SELECT tenant_id FROM user_tenant_memberships
         WHERE user_id = $1 AND tenant_id = $2 AND is_active = true
         LIMIT 1`,
        [userId, targetTenantId],
      );
      if (checkRes.rows.length === 0) return false;

      await client.query(
        `UPDATE users SET active_tenant_id = $2, updated_at = NOW() WHERE id = $1`,
        [userId, targetTenantId],
      );
      return true;
    });
  }

  /** Persists a new tenant-scoped role and its permission grants. */
  async createRole(role: PersistedRoleRecord): Promise<void> {
    const derivedSlug = role.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
    const roleCode = role.code || (derivedSlug ? `role_${derivedSlug}` : role.id);
    await this.dbService!.transaction(async (client) => {
      await client.query(`SELECT set_config('app.current_tenant_id', $1, true)`, [role.tenantId]);
      await client.query(
        `INSERT INTO roles (id, code, name, description, is_system, tenant_id, created_at, updated_at)
         VALUES ($1, $2, $3, $4, false, $5, $6, $7)
         ON CONFLICT (id) DO UPDATE SET
           code = COALESCE(roles.code, EXCLUDED.code),
           name = EXCLUDED.name,
           description = EXCLUDED.description,
           updated_at = EXCLUDED.updated_at`,
        [role.id, roleCode, role.name, role.description || '', role.tenantId, role.createdAt, role.updatedAt],
      );
      for (const perm of role.permissions) {
        await client.query(
          `INSERT INTO role_permissions (role_id, permission, tenant_id)
           VALUES ($1, $2, $3)
           ON CONFLICT (role_id, permission) DO NOTHING`,
          [role.id, perm, role.tenantId],
        );
      }
    }, role.tenantId);
  }

  /** Lists tenant-visible and system roles from PostgreSQL. */
  async listRoles(tenantId: string): Promise<PersistedRoleRecord[]> {
    return this.withIamBypass(async (client) => {
      const res = await client.query<Record<string, unknown>>(
        `SELECT r.id, COALESCE(r.code, r.id) AS code, r.name, r.description, r.is_system, r.tenant_id, r.created_at, r.updated_at,
                COALESCE(array_agg(rp.permission) FILTER (WHERE rp.permission IS NOT NULL), '{}') AS permissions
         FROM roles r
         LEFT JOIN role_permissions rp ON r.id = rp.role_id
         WHERE (r.tenant_id = $1 OR r.tenant_id = 'system') AND r.deleted_at IS NULL
         GROUP BY r.id`,
        [tenantId],
      );

      return res.rows.map((row) => ({
        id: String(row.id),
        code: String(row.code || row.id),
        name: String(row.name),
        description: row.description ? String(row.description) : undefined,
        isSystem: Boolean(row.is_system),
        tenantId: String(row.tenant_id),
        permissions: (row.permissions as string[]) || [],
        createdAt: new Date(row.created_at as string),
        updatedAt: new Date(row.updated_at as string),
      }));
    });
  }

  /** Updates authenticated user's profile fields and JSONB metadata in PostgreSQL. */
  async updateSelfProfile(
    userId: string,
    payload: { firstName?: string; lastName?: string; fullName?: string; metadata?: Record<string, unknown> },
  ): Promise<void> {
    await this.withIamBypass(async (client) => {
      let firstName = payload.firstName?.trim();
      let lastName = payload.lastName?.trim();
      if (!firstName && payload.fullName?.trim()) {
        const parts = payload.fullName.trim().split(/\s+/);
        firstName = parts[0] || '';
        lastName = parts.slice(1).join(' ');
      }
      const safeMeta = sanitizeSelfProfileMetadata(payload.metadata);
      const metaPatch = JSON.stringify(safeMeta);
      await client.query(
        `UPDATE users
         SET first_name = COALESCE(NULLIF($2, ''), first_name),
             last_name = COALESCE($3, last_name),
             metadata = COALESCE(metadata, '{}'::jsonb) || $4::jsonb,
             updated_at = NOW()
         WHERE id = $1`,
        [userId, firstName ?? null, lastName ?? null, metaPatch],
      );
    });
  }

  /** Lists active devices/sessions for a user from PostgreSQL with tenant RLS scope. */
  async listUserSessions(userId: string, tenantId: string): Promise<Array<Record<string, unknown>>> {
    const devicesRes = await this.dbService!.query<Record<string, unknown>>(
      `SELECT id, device_name, ip_address, city, country, trusted, last_active_at, created_at
       FROM user_devices WHERE tenant_id = $1 AND user_id = $2 ORDER BY last_active_at DESC LIMIT 20`,
      [tenantId, userId],
      tenantId,
    );
    return devicesRes.rows.map((r) => ({
      id: String(r.id),
      device: String(r.device_name || 'Web Browser Session'),
      location: [r.city, r.country].filter(Boolean).join(', ') || 'Verified Location',
      ipAddress: String(r.ip_address || '127.0.0.1'),
      lastActive: r.last_active_at ? new Date(String(r.last_active_at)).toISOString() : new Date().toISOString(),
      isCurrent: Boolean(r.trusted),
    }));
  }

  /** Removes a tracked user device/session record. */
  async revokeUserSession(userId: string, tenantId: string, sessionId: string): Promise<void> {
    await this.dbService!.query(`DELETE FROM user_devices WHERE tenant_id = $1 AND user_id = $2 AND id = $3`, [tenantId, userId, sessionId], tenantId);
    await this.dbService!.query(`UPDATE sessions SET is_revoked = true, updated_at = NOW() WHERE tenant_id = $1 AND user_id = $2 AND id = $3`, [tenantId, userId, sessionId], tenantId);
  }

  /** Revokes all non-current tracked device sessions for a user. */
  async revokeAllUserSessions(userId: string, tenantId: string): Promise<void> {
    await this.dbService!.query(`DELETE FROM user_devices WHERE tenant_id = $1 AND user_id = $2 AND trusted = false`, [tenantId, userId], tenantId);
    await this.dbService!.query(`UPDATE sessions SET is_revoked = true, updated_at = NOW() WHERE tenant_id = $1 AND user_id = $2`, [tenantId, userId], tenantId);
  }

  /** Assigns a role to an existing user inside PostgreSQL. */
  async assignRole(userId: string, roleId: string, tenantId: string): Promise<void> {
    await this.dbService!.transaction(async (client) => {
      await client.query("SET LOCAL app.bypass_rls = 'on';");
      await client.query(`SELECT set_config('app.current_tenant_id', $1, true)`, [tenantId]);
      await client.query(
        `INSERT INTO user_roles (user_id, role_id, tenant_id)
         VALUES ($1, $2, $3)
         ON CONFLICT (user_id, role_id) DO NOTHING`,
        [userId, roleId, tenantId],
      );
      const membershipId = `utm_${uuidv4().replace(/-/g, '').slice(0, 16)}`;
      await client.query(
        `INSERT INTO user_tenant_memberships (id, user_id, tenant_id, role_id, is_default, is_active)
         VALUES ($1, $2, $3, $4, true, true)
         ON CONFLICT (user_id, tenant_id, role_id) DO NOTHING`,
        [membershipId, userId, tenantId, roleId],
      );
    }, tenantId);
  }
}
