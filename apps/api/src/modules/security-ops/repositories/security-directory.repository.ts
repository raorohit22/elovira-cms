/**
 * @fileoverview Repository for User Security Profiles, Session Revocation, Account Restrictions & Dashboard KPIs
 * @module modules/security-ops/repositories/security-directory.repository
 */

import { Injectable, Logger, NotFoundException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import type {
  SecurityDashboardSummary,
  UserSecurityProfile,
  UserSecurityRow,
} from '../security-center.types';

@Injectable()
export class SecurityDirectoryRepository {
  private readonly logger = new Logger(SecurityDirectoryRepository.name);
  private readonly restrictionsMem: Array<{
    id: string;
    tenantId: string;
    userId: string;
    action: string;
    reason: string;
    expiresAt: string | null;
    actorId: string;
    actorIp: string | null;
    createdAt: string;
  }> = [];

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  isAvailable(): boolean {
    return Boolean(this.dbService?.getPool?.());
  }

  async listUsersSecurityDirectory(
    tenantId: string,
    opts?: { userId?: string; search?: string; status?: string; branchId?: string; page?: number; limit?: number },
  ): Promise<{ items: UserSecurityRow[]; total: number }> {
    if (!this.isAvailable()) return { items: [], total: 0 };
    const page = Math.max(1, opts?.page || 1);
    const limit = Math.min(100, Math.max(1, opts?.limit || 25));
    const offset = (page - 1) * limit;

    const params: unknown[] = [tenantId];
    const conds: string[] = ['u.tenant_id = $1'];
    if (opts?.userId) {
      params.push(opts.userId);
      conds.push(`u.id = $${params.length}`);
    }
    if (opts?.status) {
      params.push(opts.status);
      conds.push(`u.status = $${params.length}`);
    }
    if (opts?.branchId) {
      params.push(opts.branchId);
      conds.push(`u.branch_id = $${params.length}`);
    }
    if (opts?.search) {
      params.push(`%${opts.search.trim().toLowerCase()}%`);
      conds.push(
        `(LOWER(u.email) LIKE $${params.length} OR LOWER(CONCAT(u.first_name,' ',u.last_name)) LIKE $${params.length} OR LOWER(COALESCE(u.username,'')) LIKE $${params.length} OR COALESCE(host(u.last_login_ip),'') LIKE $${params.length})`,
      );
    }
    const whereSql = conds.join(' AND ');

    const cntRes = await this.dbService!.query<{ cnt: string }>(
      `SELECT COUNT(*)::text AS cnt FROM users u WHERE ${whereSql}`,
      params,
      tenantId,
    );

    const rowsRes = await this.dbService!.query<Record<string, unknown>>(
      `SELECT
         u.id, u.email, u.username, u.status, u.must_change_password, u.last_login_at,
         host(u.last_login_ip) AS last_ip, family(u.last_login_ip) AS last_ip_family,
         u.first_name, u.last_name, u.metadata,
         COALESCE(u.designation, he.designation, '') AS designation,
         COALESCE(he.employee_number, '') AS employee_number,
         COALESCE(hd.department_name, '') AS department_name,
         COALESCE(cb.name, '') AS branch_name,
         COALESCE(
           NULLIF(ARRAY(
             SELECT DISTINCT r.name
             FROM iam_user_role_assignments a
             JOIN roles r ON r.id = a.role_id
             WHERE a.user_id = u.id AND a.tenant_id = $1
               AND a.is_active = true AND r.is_active = true AND r.deleted_at IS NULL
               AND a.valid_from <= NOW() AND (a.valid_until IS NULL OR a.valid_until > NOW())
           ), '{}'),
           NULLIF(ARRAY(
             SELECT DISTINCT r.name
             FROM user_tenant_memberships m
             JOIN roles r ON r.id = m.role_id
             WHERE m.user_id = u.id AND m.tenant_id = $1 AND m.is_active = true
               AND r.is_active = true AND r.deleted_at IS NULL
           ), '{}'),
           ARRAY(
             SELECT DISTINCT r.name
             FROM user_roles ur
             JOIN roles r ON r.id = ur.role_id
             WHERE ur.user_id = u.id AND r.deleted_at IS NULL
           ),
           '{}'
         ) AS role_names,
         (SELECT s.ip_address FROM sessions s WHERE s.user_id = u.id AND s.is_revoked = false AND s.expires_at > NOW() ORDER BY s.last_activity_at DESC LIMIT 1) AS current_ip,
         (SELECT MAX(s.last_activity_at) FROM sessions s WHERE s.user_id = u.id AND s.is_revoked = false AND s.expires_at > NOW()) AS last_active_at,
         (SELECT COUNT(*)::int FROM sessions s WHERE s.user_id = u.id AND s.is_revoked = false AND s.expires_at > NOW()) AS active_session_count,
         (SELECT COUNT(*)::int FROM user_login_events e WHERE e.user_id = u.id AND e.status = 'failure' AND e.created_at > NOW() - INTERVAL '24 hours') AS failed_logins_recent,
         (SELECT COUNT(*)::int FROM user_devices d WHERE d.user_id = u.id AND d.trusted = false) AS untrusted_device_count,
         (SELECT e.country_code FROM user_login_events e WHERE e.user_id = u.id ORDER BY e.created_at DESC LIMIT 1) AS last_country,
         (SELECT e.city FROM user_login_events e WHERE e.user_id = u.id ORDER BY e.created_at DESC LIMIT 1) AS last_city,
         EXISTS (
           SELECT 1 FROM ip_rules r
           WHERE r.tenant_id = $1 AND r.action = 'block' AND r.status = 'active' AND r.unblocked_at IS NULL
             AND (r.expires_at IS NULL OR r.expires_at > NOW())
             AND u.last_login_ip IS NOT NULL AND r.cidr >>= u.last_login_ip
         ) AS ip_blocked,
         (SELECT COUNT(DISTINCT e2.user_id)::int FROM user_login_events e2
          WHERE e2.tenant_id = $1 AND u.last_login_ip IS NOT NULL AND e2.ip_address = u.last_login_ip AND e2.created_at > NOW() - INTERVAL '30 days') AS shared_ip_users
       FROM users u
       LEFT JOIN hr_employees he ON LOWER(he.email) = LOWER(u.email) AND he.tenant_id = u.tenant_id
       LEFT JOIN hr_departments hd ON hd.id = COALESCE(u.department_id, he.department_id)
       LEFT JOIN cln_branches cb ON cb.id = u.branch_id
       WHERE ${whereSql}
       ORDER BY COALESCE(u.last_login_at, u.updated_at) DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset],
      tenantId,
    );

    const items: UserSecurityRow[] = rowsRes.rows.map((r) => {
      const meta = (r.metadata as Record<string, unknown>) || {};
      const lastKnownIp = r.last_ip ? String(r.last_ip) : null;
      const currentIp = r.current_ip ? String(r.current_ip) : lastKnownIp;
      return {
        id: String(r.id),
        email: String(r.email),
        username: r.username ? String(r.username) : null,
        fullName: `${r.first_name || ''} ${r.last_name || ''}`.trim() || String(r.email),
        avatarUrl: typeof meta.avatar === 'string' ? meta.avatar : '',
        employeeId: r.employee_number ? String(r.employee_number) : null,
        designation: r.designation ? String(r.designation) : null,
        departmentName: r.department_name ? String(r.department_name) : (typeof meta.department === 'string' ? meta.department : null),
        branchName: r.branch_name ? String(r.branch_name) : null,
        roles: Array.isArray(r.role_names) ? (r.role_names as string[]) : [],
        accountStatus: String(r.status || 'active'),
        mustChangePassword: Boolean(r.must_change_password),
        lastLoginAt: r.last_login_at ? new Date(String(r.last_login_at)).toISOString() : null,
        lastActiveAt: r.last_active_at ? new Date(String(r.last_active_at)).toISOString() : null,
        lastKnownIp,
        currentIp,
        ipVersion: Number(r.last_ip_family) === 6 ? 6 : lastKnownIp ? 4 : null,
        isCurrentIpBlocked: Boolean(r.ip_blocked),
        country: r.last_country ? String(r.last_country) : null,
        city: r.last_city ? String(r.last_city) : null,
        activeSessionCount: Number(r.active_session_count || 0),
        failedLoginsRecent: Number(r.failed_logins_recent || 0),
        untrustedDeviceCount: Number(r.untrusted_device_count || 0),
        sharedIpUserCount: Number(r.shared_ip_users || 0),
      };
    });

    return { items, total: Number(cntRes.rows[0]?.cnt || 0) };
  }

  async getUserSecurityProfile(tenantId: string, userId: string): Promise<UserSecurityProfile> {
    if (!this.isAvailable()) throw new NotFoundException(`User '${userId}' not found`);
    const dir = await this.listUsersSecurityDirectory(tenantId, { userId, limit: 1 });
    const userRow = dir.items[0];
    if (!userRow) throw new NotFoundException(`User '${userId}' not found`);

    const userExtraRes = await this.dbService!.query<Record<string, unknown>>(
      `SELECT status_reason, suspended_at, suspension_expires_at FROM users WHERE tenant_id = $1 AND id = $2 LIMIT 1`,
      [tenantId, userId],
      tenantId,
    );
    const sessionsRes = await this.dbService!.query<Record<string, unknown>>(
      `SELECT id, ip_address, user_agent, device_id, country_code, city, is_locked, last_activity_at, expires_at, created_at
       FROM sessions WHERE tenant_id = $1 AND user_id = $2 AND is_revoked = false AND expires_at > NOW()
       ORDER BY last_activity_at DESC`,
      [tenantId, userId],
      tenantId,
    );
    const ipHistRes = await this.dbService!.query<Record<string, unknown>>(
      `SELECT
         host(e.ip_address) AS ip_str,
         MAX(e.ip_version) AS ip_version,
         MAX(e.country_code) AS country,
         MAX(e.region) AS region,
         MAX(e.city) AS city,
         MAX(e.isp) AS isp,
         MAX(e.asn) AS asn,
         MAX(e.reverse_dns) AS reverse_dns,
         MAX(e.connection_type) AS connection_type,
         COUNT(*)::int AS event_count,
         MIN(e.created_at) AS first_seen_at,
         MAX(e.created_at) AS last_seen_at,
         EXISTS (
           SELECT 1 FROM ip_rules r WHERE r.tenant_id = $1 AND r.action = 'block' AND r.status = 'active' AND r.unblocked_at IS NULL
             AND (r.expires_at IS NULL OR r.expires_at > NOW()) AND r.cidr >>= e.ip_address
         ) AS is_blocked,
         (SELECT COUNT(DISTINCT e2.user_id)::int FROM user_login_events e2 WHERE e2.tenant_id = $1 AND e2.ip_address = e.ip_address) AS shared_users_count
       FROM user_login_events e
       WHERE e.tenant_id = $1 AND e.user_id = $2
       GROUP BY e.ip_address
       ORDER BY MAX(e.created_at) DESC
       LIMIT 30`,
      [tenantId, userId],
      tenantId,
    );
    const restrRes = await this.dbService!.query<Record<string, unknown>>(
      `SELECT * FROM user_account_restrictions WHERE tenant_id = $1 AND user_id = $2 ORDER BY created_at DESC LIMIT 30`,
      [tenantId, userId],
      tenantId,
    );

    const extra = userExtraRes.rows[0] || {};
    return {
      user: {
        ...userRow,
        statusReason: extra.status_reason ? String(extra.status_reason) : null,
        suspendedAt: extra.suspended_at ? new Date(String(extra.suspended_at)).toISOString() : null,
        suspensionExpiresAt: extra.suspension_expires_at ? new Date(String(extra.suspension_expires_at)).toISOString() : null,
      },
      activeSessions: sessionsRes.rows.map((s) => ({
        id: String(s.id),
        ipAddress: s.ip_address ? String(s.ip_address) : null,
        userAgent: s.user_agent ? String(s.user_agent) : null,
        deviceId: s.device_id ? String(s.device_id) : null,
        countryCode: s.country_code ? String(s.country_code) : null,
        city: s.city ? String(s.city) : null,
        isLocked: Boolean(s.is_locked),
        lastActivityAt: new Date(String(s.last_activity_at)).toISOString(),
        expiresAt: new Date(String(s.expires_at)).toISOString(),
        createdAt: new Date(String(s.created_at)).toISOString(),
      })),
      ipHistory: ipHistRes.rows.map((h) => ({
        ipAddress: String(h.ip_str),
        ipVersion: Number(h.ip_version) === 6 ? 6 : 4,
        country: h.country ? String(h.country) : null,
        region: h.region ? String(h.region) : null,
        city: h.city ? String(h.city) : null,
        isp: h.isp ? String(h.isp) : null,
        asn: h.asn ? String(h.asn) : null,
        reverseDns: h.reverse_dns ? String(h.reverse_dns) : null,
        connectionType: h.connection_type ? String(h.connection_type) : null,
        eventCount: Number(h.event_count || 0),
        firstSeenAt: new Date(String(h.first_seen_at)).toISOString(),
        lastSeenAt: new Date(String(h.last_seen_at)).toISOString(),
        isBlocked: Boolean(h.is_blocked),
        sharedUsersCount: Number(h.shared_users_count || 0),
      })),
      devices: [],
      restrictions: restrRes.rows.map((r) => ({
        id: String(r.id),
        action: String(r.action),
        reason: String(r.reason),
        expiresAt: r.expires_at ? new Date(String(r.expires_at)).toISOString() : null,
        actorId: String(r.actor_id),
        actorIp: r.actor_ip ? String(r.actor_ip) : null,
        createdAt: new Date(String(r.created_at)).toISOString(),
      })),
    };
  }

  async applyAccountRestriction(params: {
    tenantId: string;
    userId: string;
    action: 'suspend' | 'deactivate' | 'restore' | 'unlock' | 'force_password_reset' | 'revoke_sessions';
    reason: string;
    actorId: string;
    actorIp?: string;
    expiresAt?: Date | null;
  }): Promise<{ revokedSessionIds: string[] }> {
    const restrId = `uar_${crypto.randomBytes(8).toString('hex')}`;
    this.restrictionsMem.unshift({
      id: restrId,
      tenantId: params.tenantId,
      userId: params.userId,
      action: params.action,
      reason: params.reason,
      expiresAt: params.expiresAt ? params.expiresAt.toISOString() : null,
      actorId: params.actorId,
      actorIp: params.actorIp || null,
      createdAt: new Date().toISOString(),
    });

    if (!this.isAvailable()) return { revokedSessionIds: [] };

    return this.dbService!.transaction(async (client) => {
      await client.query("SET LOCAL app.bypass_rls = 'on';");
      const userCheck = await client.query<{ id: string }>(
        `SELECT id FROM users WHERE id = $1 AND tenant_id = $2 LIMIT 1`,
        [params.userId, params.tenantId],
      );
      if (!userCheck.rows[0]) throw new NotFoundException(`User '${params.userId}' not found`);

      let revokedSessionIds: string[] = [];
      if (params.action === 'suspend' || params.action === 'deactivate') {
        const nextStatus = params.action === 'deactivate' ? 'inactive' : 'suspended';
        await client.query(
          `UPDATE users SET status = $2, status_reason = $3, suspended_at = NOW(), suspended_by = $4, suspension_expires_at = $5, updated_at = NOW() WHERE id = $1`,
          [params.userId, nextStatus, params.reason, params.actorId, params.expiresAt || null],
        );
        await client.query(`UPDATE user_tenant_memberships SET is_active = false WHERE user_id = $1 AND tenant_id = $2`, [params.userId, params.tenantId]);
      } else if (params.action === 'restore') {
        await client.query(
          `UPDATE users SET status = 'active', status_reason = NULL, suspended_at = NULL, suspended_by = NULL, suspension_expires_at = NULL, failed_login_attempts = 0, lockout_until = NULL, updated_at = NOW() WHERE id = $1`,
          [params.userId],
        );
        await client.query(`UPDATE user_tenant_memberships SET is_active = true WHERE user_id = $1 AND tenant_id = $2`, [params.userId, params.tenantId]);
      } else if (params.action === 'unlock') {
        await client.query(`UPDATE users SET failed_login_attempts = 0, lockout_until = NULL, updated_at = NOW() WHERE id = $1`, [params.userId]);
      } else if (params.action === 'force_password_reset') {
        await client.query(`UPDATE users SET must_change_password = true, status_reason = $2, updated_at = NOW() WHERE id = $1`, [params.userId, params.reason]);
      }

      if (params.action === 'suspend' || params.action === 'deactivate' || params.action === 'revoke_sessions') {
        const revRes = await client.query<{ id: string }>(
          `UPDATE sessions SET is_revoked = true, revoked_at = NOW(), revoked_by = $2, revoke_reason = $3, updated_at = NOW()
           WHERE user_id = $1 AND is_revoked = false RETURNING id`,
          [params.userId, params.actorId, params.reason],
        );
        revokedSessionIds = revRes.rows.map((r) => r.id);
      }

      await client.query(
        `INSERT INTO user_account_restrictions (id, tenant_id, user_id, action, reason, expires_at, actor_id, actor_ip, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW())`,
        [restrId, params.tenantId, params.userId, params.action, params.reason, params.expiresAt || null, params.actorId, params.actorIp || null],
      );
      return { revokedSessionIds };
    });
  }

  async revokeSingleSession(tenantId: string, sid: string, actorId: string, reason: string): Promise<string> {
    if (!this.isAvailable()) return '';
    const res = await this.dbService!.query<{ user_id: string }>(
      `UPDATE sessions SET is_revoked = true, revoked_at = NOW(), revoked_by = $3, revoke_reason = $4, updated_at = NOW()
       WHERE tenant_id = $1 AND id = $2 RETURNING user_id`,
      [tenantId, sid, actorId, reason],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Active session '${sid}' not found`);
    return res.rows[0].user_id;
  }

  async getDashboardData(tenantId: string): Promise<Omit<SecurityDashboardSummary, 'recentSecurityEvents' | 'activeRestrictions'>> {
    if (!this.isAvailable()) {
      return {
        metrics: { totalActiveUsers: 0, activeSessions: 0, uniqueIpAddresses: 0, successfulLoginsToday: 0, failedLoginsToday: 0, blockedIpRules: 0, activeIpRestrictions: 0, suspiciousEventsOpen: 0, untrustedDevices: 0, suspendedUsers: 0 },
        topIpActivity: [],
        recentLocations: [],
        recentlyBlockedUsers: [],
      };
    }
    const mRes = await this.dbService!.query<Record<string, unknown>>(
      `SELECT
         (SELECT COUNT(*)::int FROM users WHERE tenant_id = $1 AND status = 'active') AS total_active_users,
         (SELECT COUNT(*)::int FROM sessions WHERE tenant_id = $1 AND is_revoked = false AND expires_at > NOW()) AS active_sessions,
         (SELECT COUNT(DISTINCT ip_address)::int FROM user_login_events WHERE tenant_id = $1 AND created_at > NOW() - INTERVAL '30 days') AS unique_ips,
         (SELECT COUNT(*)::int FROM user_login_events WHERE tenant_id = $1 AND event_type = 'login_success' AND created_at >= CURRENT_DATE) AS logins_today,
         (SELECT COUNT(*)::int FROM user_login_events WHERE tenant_id = $1 AND status = 'failure' AND created_at >= CURRENT_DATE) AS failures_today,
         (SELECT COUNT(*)::int FROM ip_rules WHERE tenant_id = $1 AND action = 'block' AND status = 'active' AND unblocked_at IS NULL AND (expires_at IS NULL OR expires_at > NOW())) AS blocked_ip_rules,
         (SELECT COUNT(*)::int FROM ip_rules WHERE tenant_id = $1 AND status = 'active' AND unblocked_at IS NULL AND (expires_at IS NULL OR expires_at > NOW())) AS active_ip_restrictions,
         (SELECT COUNT(*)::int FROM security_events WHERE tenant_id = $1 AND investigation_status IN ('open', 'investigating')) AS suspicious_open,
         (SELECT COUNT(*)::int FROM user_devices WHERE tenant_id = $1 AND trusted = false) AS untrusted_devices,
         (SELECT COUNT(*)::int FROM users WHERE tenant_id = $1 AND status IN ('suspended', 'locked', 'inactive')) AS suspended_users`,
      [tenantId],
      tenantId,
    );
    const topIpRes = await this.dbService!.query<Record<string, unknown>>(
      `SELECT host(e.ip_address) AS ip_str, COUNT(*)::int AS event_count,
              COUNT(*) FILTER (WHERE e.status = 'failure')::int AS failed_count,
              COUNT(DISTINCT e.user_id)::int AS distinct_users, MAX(e.created_at) AS last_seen_at,
              EXISTS (SELECT 1 FROM ip_rules r WHERE r.tenant_id = $1 AND r.action = 'block' AND r.status = 'active' AND r.unblocked_at IS NULL AND r.cidr >>= e.ip_address) AS is_blocked
       FROM user_login_events e WHERE e.tenant_id = $1 AND e.created_at > NOW() - INTERVAL '30 days'
       GROUP BY e.ip_address ORDER BY COUNT(*) DESC LIMIT 10`,
      [tenantId],
      tenantId,
    );
    const locRes = await this.dbService!.query<Record<string, unknown>>(
      `SELECT COALESCE(country_code, 'Unknown') AS country, city, COUNT(*)::int AS event_count, MAX(created_at) AS last_seen_at
       FROM user_login_events WHERE tenant_id = $1 AND (country_code IS NOT NULL OR city IS NOT NULL)
       GROUP BY COALESCE(country_code, 'Unknown'), city ORDER BY MAX(created_at) DESC LIMIT 10`,
      [tenantId],
      tenantId,
    );
    const blockedUsersRes = await this.dbService!.query<Record<string, unknown>>(
      `SELECT id, email, TRIM(CONCAT(first_name,' ',last_name)) AS full_name, status, status_reason, suspended_at
       FROM users WHERE tenant_id = $1 AND status IN ('suspended', 'locked', 'inactive')
       ORDER BY COALESCE(suspended_at, updated_at) DESC LIMIT 10`,
      [tenantId],
      tenantId,
    );
    const m = mRes.rows[0] || {};
    return {
      metrics: {
        totalActiveUsers: Number(m.total_active_users || 0),
        activeSessions: Number(m.active_sessions || 0),
        uniqueIpAddresses: Number(m.unique_ips || 0),
        successfulLoginsToday: Number(m.logins_today || 0),
        failedLoginsToday: Number(m.failures_today || 0),
        blockedIpRules: Number(m.blocked_ip_rules || 0),
        activeIpRestrictions: Number(m.active_ip_rules ?? m.active_ip_restrictions ?? 0),
        suspiciousEventsOpen: Number(m.suspicious_open || 0),
        untrustedDevices: Number(m.untrusted_devices || 0),
        suspendedUsers: Number(m.suspended_users || 0),
      },
      topIpActivity: topIpRes.rows.map((r) => ({
        ipAddress: String(r.ip_str),
        eventCount: Number(r.event_count || 0),
        failedCount: Number(r.failed_count || 0),
        distinctUsers: Number(r.distinct_users || 0),
        lastSeenAt: new Date(String(r.last_seen_at)).toISOString(),
        isBlocked: Boolean(r.is_blocked),
      })),
      recentLocations: locRes.rows.map((r) => ({
        country: String(r.country),
        city: r.city ? String(r.city) : null,
        eventCount: Number(r.event_count || 0),
        lastSeenAt: new Date(String(r.last_seen_at)).toISOString(),
      })),
      recentlyBlockedUsers: blockedUsersRes.rows.map((r) => ({
        userId: String(r.id),
        fullName: String(r.full_name || r.email),
        email: String(r.email),
        status: String(r.status),
        statusReason: r.status_reason ? String(r.status_reason) : null,
        suspendedAt: r.suspended_at ? new Date(String(r.suspended_at)).toISOString() : null,
      })),
    };
  }
}
