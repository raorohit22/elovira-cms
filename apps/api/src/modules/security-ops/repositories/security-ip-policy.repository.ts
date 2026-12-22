/**
 * @fileoverview Dual-Mode PostgreSQL & In-Memory Repository for IP Rules, Trusted Networks & Policies
 * @module modules/security-ops/repositories/security-ip-policy.repository
 */

import { Injectable, Logger, NotFoundException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { ipMatchesCidr, normalizeIp, parseIpOrCidr } from '../../../common/utils/ip-network.helper';
import type {
  IpImpactPreview,
  IpRuleAction,
  IpRuleAssociatedUser,
  IpRuleExtendedRecord,
  IpRuleMode,
  IpRuleScope,
  IpRuleStatus,
  SecurityAccessPolicyRecord,
  SecurityGlobalSettingsRecord,
} from '../security-center.types';

@Injectable()
export class SecurityIpPolicyRepository {
  private readonly logger = new Logger(SecurityIpPolicyRepository.name);
  private readonly rulesMem = new Map<string, Map<string, IpRuleExtendedRecord>>();
  private readonly settingsMem = new Map<string, SecurityGlobalSettingsRecord>();
  private readonly policiesMem = new Map<string, Map<string, SecurityAccessPolicyRecord>>();

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  isAvailable(): boolean {
    return Boolean(this.dbService?.getPool?.());
  }

  private computeStatus(row: { status?: string; startsAt?: Date | null; expiresAt?: Date | null; unblockedAt?: Date | null }): IpRuleStatus {
    if (row.unblockedAt || row.status === 'unblocked') return 'unblocked';
    const now = Date.now();
    if (row.expiresAt && row.expiresAt.getTime() <= now) return 'expired';
    if (row.startsAt && row.startsAt.getTime() > now) return 'scheduled';
    return 'active';
  }

  private parseAssociatedUsers(raw: unknown): IpRuleAssociatedUser[] {
    if (!Array.isArray(raw)) return [];
    const out: IpRuleAssociatedUser[] = [];
    for (const item of raw) {
      if (!item || typeof item !== 'object') continue;
      const obj = item as Record<string, unknown>;
      if (!obj.id) continue;
      out.push({
        id: String(obj.id),
        fullName: String(obj.fullName || obj.email || obj.id),
        email: String(obj.email || ''),
        status: obj.status ? String(obj.status) : undefined,
        lastSeenAt: obj.lastSeenAt ? new Date(String(obj.lastSeenAt)).toISOString() : null,
      });
    }
    return out;
  }

  private mapRuleRow(r: Record<string, unknown>): IpRuleExtendedRecord {
    const startsAt = r.starts_at ? new Date(String(r.starts_at)) : null;
    const expiresAt = r.expires_at ? new Date(String(r.expires_at)) : null;
    const unblockedAt = r.unblocked_at ? new Date(String(r.unblocked_at)) : null;
    const ipStr = String(r.ip_address || '');
    const cidrStr = r.cidr ? String(r.cidr) : parseIpOrCidr(ipStr)?.canonicalCidr || ipStr;
    const targetUserId = r.target_user_id ? String(r.target_user_id) : null;
    const targetUser: IpRuleAssociatedUser | null =
      targetUserId && (r.target_user_email || r.target_user_name)
        ? {
            id: targetUserId,
            fullName: String(r.target_user_name || '').trim() || String(r.target_user_email),
            email: String(r.target_user_email || ''),
            status: r.target_user_status ? String(r.target_user_status) : undefined,
          }
        : null;
    const associatedUsers = this.parseAssociatedUsers(r.associated_users);
    const associatedUsersCount = r.associated_users_count !== undefined ? Number(r.associated_users_count || 0) : associatedUsers.length;
    const createdByName = r.created_by_name ? String(r.created_by_name) : r.created_by_email ? String(r.created_by_email) : null;
    const unblockedByName = r.unblocked_by_name ? String(r.unblocked_by_name) : r.unblocked_by_email ? String(r.unblocked_by_email) : null;
    return {
      id: String(r.id),
      tenantId: String(r.tenant_id),
      ipAddress: ipStr,
      cidr: cidrStr,
      ipVersion: Number(r.ip_version) === 6 ? 6 : 4,
      action: (String(r.action) === 'allow' ? 'allow' : 'block') as IpRuleAction,
      ruleMode: (String(r.rule_mode || 'single_ip') as IpRuleMode),
      scope: (String(r.scope || 'tenant') as IpRuleScope),
      targetUserId,
      targetUser,
      associatedUsers,
      associatedUsersCount,
      targetBranchId: r.target_branch_id ? String(r.target_branch_id) : null,
      networkName: r.network_name ? String(r.network_name) : null,
      reason: String(r.reason || ''),
      description: r.description ? String(r.description) : null,
      status: this.computeStatus({ status: r.status ? String(r.status) : undefined, startsAt, expiresAt, unblockedAt }),
      startsAt: startsAt ? startsAt.toISOString() : null,
      expiresAt: expiresAt ? expiresAt.toISOString() : null,
      unblockedAt: unblockedAt ? unblockedAt.toISOString() : null,
      unblockedBy: r.unblocked_by ? String(r.unblocked_by) : null,
      unblockedByName,
      unblockReason: r.unblock_reason ? String(r.unblock_reason) : null,
      hitCount: Number(r.hit_count || 0),
      lastHitAt: r.last_hit_at ? new Date(String(r.last_hit_at)).toISOString() : null,
      createdBy: r.created_by ? String(r.created_by) : null,
      createdByName,
      approvedBy: r.approved_by ? String(r.approved_by) : null,
      reviewAt: r.review_at ? new Date(String(r.review_at)).toISOString() : null,
      createdAt: r.created_at ? new Date(String(r.created_at)).toISOString() : new Date().toISOString(),
    };
  }

  async createRule(input: {
    tenantId: string;
    ipAddress: string;
    cidr: string;
    ipVersion: 4 | 6;
    action: IpRuleAction;
    ruleMode: IpRuleMode;
    scope: IpRuleScope;
    targetUserId?: string | null;
    targetBranchId?: string | null;
    networkName?: string | null;
    reason: string;
    description?: string | null;
    startsAt?: Date | null;
    expiresAt?: Date | null;
    reviewAt?: Date | null;
    createdBy?: string | null;
    approvedBy?: string | null;
  }): Promise<IpRuleExtendedRecord> {
    const id = `ipr_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date();
    const initialStatus = this.computeStatus({ startsAt: input.startsAt, expiresAt: input.expiresAt });
    const record: IpRuleExtendedRecord = {
      id,
      tenantId: input.tenantId,
      ipAddress: input.ipAddress,
      cidr: input.cidr,
      ipVersion: input.ipVersion,
      action: input.action,
      ruleMode: input.ruleMode,
      scope: input.scope,
      targetUserId: input.targetUserId ?? null,
      targetBranchId: input.targetBranchId ?? null,
      networkName: input.networkName ?? null,
      reason: input.reason,
      description: input.description ?? null,
      status: initialStatus,
      startsAt: input.startsAt ? input.startsAt.toISOString() : null,
      expiresAt: input.expiresAt ? input.expiresAt.toISOString() : null,
      unblockedAt: null,
      unblockedBy: null,
      unblockReason: null,
      hitCount: 0,
      lastHitAt: null,
      createdBy: input.createdBy ?? null,
      approvedBy: input.approvedBy ?? null,
      reviewAt: input.reviewAt ? input.reviewAt.toISOString() : null,
      createdAt: now.toISOString(),
    };

    if (this.isAvailable()) {
      await this.dbService!.query(
        `INSERT INTO ip_rules (
           id, tenant_id, ip_address, cidr, ip_version, action, rule_mode, scope,
           target_user_id, target_branch_id, network_name, reason, description, status,
           starts_at, expires_at, created_by, approved_by, review_at, created_at
         ) VALUES ($1, $2, $3, $4::cidr, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, NOW())`,
        [
          id,
          input.tenantId,
          input.ipAddress,
          input.cidr,
          input.ipVersion,
          input.action,
          input.ruleMode,
          input.scope,
          input.targetUserId || null,
          input.targetBranchId || null,
          input.networkName || null,
          input.reason,
          input.description || null,
          initialStatus,
          input.startsAt || null,
          input.expiresAt || null,
          input.createdBy || null,
          input.approvedBy || null,
          input.reviewAt || null,
        ],
        input.tenantId,
      );
      return record;
    }

    const map = this.rulesMem.get(input.tenantId) || new Map<string, IpRuleExtendedRecord>();
    map.set(id, record);
    this.rulesMem.set(input.tenantId, map);
    return record;
  }

  async listRules(
    tenantId: string,
    opts?: { includeInactive?: boolean; action?: IpRuleAction; ruleMode?: IpRuleMode; branchId?: string },
  ): Promise<IpRuleExtendedRecord[]> {
    if (this.isAvailable()) {
      const res = await this.dbService!.query<Record<string, unknown>>(
        `SELECT
           r.*,
           NULLIF(TRIM(CONCAT(tu.first_name, ' ', tu.last_name)), '') AS target_user_name,
           tu.email AS target_user_email,
           tu.status AS target_user_status,
           NULLIF(TRIM(CONCAT(cb.first_name, ' ', cb.last_name)), '') AS created_by_name,
           cb.email AS created_by_email,
           NULLIF(TRIM(CONCAT(ub.first_name, ' ', ub.last_name)), '') AS unblocked_by_name,
           ub.email AS unblocked_by_email,
           COALESCE(matched.total_users, 0)::int AS associated_users_count,
           COALESCE(matched.sample_users, '[]'::jsonb) AS associated_users
         FROM ip_rules r
         LEFT JOIN users tu ON tu.id = r.target_user_id AND tu.tenant_id = r.tenant_id
         LEFT JOIN users cb ON cb.id = r.created_by
         LEFT JOIN users ub ON ub.id = r.unblocked_by
         LEFT JOIN LATERAL (
           WITH distinct_hits AS (
             SELECT
               u.id,
               COALESCE(NULLIF(TRIM(CONCAT(u.first_name, ' ', u.last_name)), ''), u.email) AS full_name,
               u.email,
               u.status,
               GREATEST(
                 u.last_login_at,
                 (SELECT MAX(e.created_at) FROM user_login_events e
                  WHERE e.tenant_id = r.tenant_id AND e.user_id = u.id AND r.cidr IS NOT NULL AND r.cidr >>= e.ip_address)
               ) AS last_seen_at
             FROM users u
             WHERE u.tenant_id = r.tenant_id
               AND r.cidr IS NOT NULL
               AND (
                 (u.last_login_ip IS NOT NULL AND r.cidr >>= u.last_login_ip)
                 OR EXISTS (
                   SELECT 1 FROM user_login_events e
                   WHERE e.tenant_id = r.tenant_id AND e.user_id = u.id AND r.cidr >>= e.ip_address
                 )
               )
           )
           SELECT
             (SELECT COUNT(*) FROM distinct_hits) AS total_users,
             (
               SELECT jsonb_agg(
                 jsonb_build_object(
                   'id', dh.id,
                   'fullName', dh.full_name,
                   'email', dh.email,
                   'status', dh.status,
                   'lastSeenAt', dh.last_seen_at
                 )
               )
               FROM (
                 SELECT * FROM distinct_hits
                 ORDER BY last_seen_at DESC NULLS LAST, email ASC
                 LIMIT 5
               ) dh
             ) AS sample_users
         ) matched ON TRUE
         WHERE r.tenant_id = $1
         ORDER BY r.created_at DESC`,
        [tenantId],
        tenantId,
      );
      let rows = res.rows.map((r) => this.mapRuleRow(r));
      if (!opts?.includeInactive) rows = rows.filter((r) => r.status === 'active');
      if (opts?.action) rows = rows.filter((r) => r.action === opts.action);
      if (opts?.ruleMode) rows = rows.filter((r) => r.ruleMode === opts.ruleMode);
      if (opts?.branchId) rows = rows.filter((r) => !r.targetBranchId || r.targetBranchId === opts.branchId);
      return rows;
    }

    const raw = Array.from(this.rulesMem.get(tenantId)?.values() || []);
    return raw
      .map((r) => ({
        ...r,
        status: this.computeStatus({
          status: r.status,
          startsAt: r.startsAt ? new Date(r.startsAt) : null,
          expiresAt: r.expiresAt ? new Date(r.expiresAt) : null,
          unblockedAt: r.unblockedAt ? new Date(r.unblockedAt) : null,
        }),
      }))
      .filter((r) => (opts?.includeInactive ? true : r.status === 'active'))
      .filter((r) => (opts?.action ? r.action === opts.action : true))
      .filter((r) => (opts?.ruleMode ? r.ruleMode === opts.ruleMode : true))
      .filter((r) => (opts?.branchId ? !r.targetBranchId || r.targetBranchId === opts.branchId : true))
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  }

  async findMatchingActiveRules(clientIp: string, tenantId?: string): Promise<IpRuleExtendedRecord[]> {
    const normalized = normalizeIp(clientIp);
    if (!normalized) return [];

    if (this.isAvailable()) {
      return this.dbService!.transaction(async (client) => {
        await client.query("SET LOCAL app.bypass_rls = 'on';");
        const res = await client.query<Record<string, unknown>>(
          `SELECT * FROM ip_rules
           WHERE status IN ('active', 'scheduled')
             AND unblocked_at IS NULL
             AND (starts_at IS NULL OR starts_at <= NOW())
             AND (expires_at IS NULL OR expires_at > NOW())
             AND ($2::varchar IS NULL OR tenant_id = $2 OR scope = 'application')
             AND cidr >>= $1::inet
           ORDER BY masklen(cidr) DESC, created_at DESC`,
          [normalized, tenantId || null],
        );
        return res.rows.map((r) => this.mapRuleRow(r));
      });
    }

    const candidates: IpRuleExtendedRecord[] = [];
    for (const [tid, map] of this.rulesMem.entries()) {
      for (const r of map.values()) {
        if (tenantId && tid !== tenantId && r.scope !== 'application') continue;
        const st = this.computeStatus({
          status: r.status,
          startsAt: r.startsAt ? new Date(r.startsAt) : null,
          expiresAt: r.expiresAt ? new Date(r.expiresAt) : null,
          unblockedAt: r.unblockedAt ? new Date(r.unblockedAt) : null,
        });
        if (st === 'active' && ipMatchesCidr(normalized, r.cidr)) {
          candidates.push({ ...r, status: st });
        }
      }
    }
    return candidates;
  }

  async updateRule(tenantId: string, ruleId: string, patch: Partial<IpRuleExtendedRecord>): Promise<IpRuleExtendedRecord> {
    if (this.isAvailable()) {
      const res = await this.dbService!.query<Record<string, unknown>>(
        `UPDATE ip_rules
         SET ip_address = COALESCE($3, ip_address),
             cidr = COALESCE($4::cidr, cidr),
             ip_version = COALESCE($5, ip_version),
             action = COALESCE($6, action),
             reason = COALESCE($7, reason),
             description = COALESCE($8, description),
             network_name = COALESCE($9, network_name),
             scope = COALESCE($10, scope),
             target_branch_id = COALESCE($11, target_branch_id),
             expires_at = COALESCE($12, expires_at),
             review_at = COALESCE($13, review_at),
             approved_by = COALESCE($14, approved_by)
         WHERE tenant_id = $1 AND id = $2
         RETURNING *`,
        [
          tenantId,
          ruleId,
          patch.ipAddress ?? null,
          patch.cidr ?? null,
          patch.ipVersion ?? null,
          patch.action ?? null,
          patch.reason ?? null,
          patch.description ?? null,
          patch.networkName ?? null,
          patch.scope ?? null,
          patch.targetBranchId ?? null,
          patch.expiresAt ?? null,
          patch.reviewAt ?? null,
          patch.approvedBy ?? null,
        ],
        tenantId,
      );
      if (!res.rows[0]) throw new NotFoundException(`IP rule '${ruleId}' not found`);
      return this.mapRuleRow(res.rows[0]);
    }

    const map = this.rulesMem.get(tenantId);
    const existing = map?.get(ruleId);
    if (!existing) throw new NotFoundException(`IP rule '${ruleId}' not found`);
    const next = { ...existing, ...patch };
    map!.set(ruleId, next);
    return next;
  }

  async unblockRule(tenantId: string, ruleId: string, actorId: string, reason: string): Promise<IpRuleExtendedRecord> {
    const nowIso = new Date().toISOString();
    if (this.isAvailable()) {
      const res = await this.dbService!.query<Record<string, unknown>>(
        `UPDATE ip_rules
         SET status = 'unblocked', unblocked_at = NOW(), unblocked_by = $3, unblock_reason = $4
         WHERE tenant_id = $1 AND id = $2
         RETURNING *`,
        [tenantId, ruleId, actorId, reason],
        tenantId,
      );
      if (!res.rows[0]) throw new NotFoundException(`IP rule '${ruleId}' not found`);
      return this.mapRuleRow(res.rows[0]);
    }

    const map = this.rulesMem.get(tenantId);
    const existing = map?.get(ruleId);
    if (!existing) throw new NotFoundException(`IP rule '${ruleId}' not found`);
    const updated: IpRuleExtendedRecord = {
      ...existing,
      status: 'unblocked',
      unblockedAt: nowIso,
      unblockedBy: actorId,
      unblockReason: reason,
    };
    map!.set(ruleId, updated);
    return updated;
  }

  async deleteRule(tenantId: string, ruleId: string): Promise<void> {
    if (this.isAvailable()) {
      const res = await this.dbService!.query(
        `DELETE FROM ip_rules WHERE tenant_id = $1 AND id = $2`,
        [tenantId, ruleId],
        tenantId,
      );
      if (!res.rowCount) throw new NotFoundException(`IP rule '${ruleId}' not found`);
      return;
    }
    const map = this.rulesMem.get(tenantId);
    if (!map?.has(ruleId)) throw new NotFoundException(`IP rule '${ruleId}' not found`);
    map.delete(ruleId);
  }

  async incrementRuleHit(ruleId: string): Promise<void> {
    if (this.isAvailable()) {
      await this.dbService!
        .transaction(async (client) => {
          await client.query("SET LOCAL app.bypass_rls = 'on';");
          await client.query(`UPDATE ip_rules SET hit_count = hit_count + 1, last_hit_at = NOW() WHERE id = $1`, [ruleId]);
        })
        .catch(() => undefined);
      return;
    }
    for (const map of this.rulesMem.values()) {
      const rec = map.get(ruleId);
      if (rec) {
        rec.hitCount += 1;
        rec.lastHitAt = new Date().toISOString();
      }
    }
  }

  async previewCidrImpact(tenantId: string, cidr: string, callerIp: string): Promise<Omit<IpImpactPreview, 'ipVersion' | 'isRange'>> {
    const callerRules = await this.findMatchingActiveRules(callerIp, tenantId);
    const hasAllow = callerRules.some((r) => r.action === 'allow' && r.status === 'active');
    if (this.isAvailable()) {
      const res = await this.dbService!.query<{ id: string; email: string; full_name: string }>(
        `SELECT DISTINCT u.id, u.email, TRIM(CONCAT(u.first_name, ' ', u.last_name)) AS full_name
         FROM users u
         WHERE u.tenant_id = $1
           AND (
             (u.last_login_ip IS NOT NULL AND $2::cidr >>= u.last_login_ip)
             OR EXISTS (
               SELECT 1 FROM user_login_events e
               WHERE e.user_id = u.id AND e.tenant_id = $1
                 AND e.created_at > NOW() - INTERVAL '30 days'
                 AND $2::cidr >>= e.ip_address
             )
           )
         LIMIT 25`,
        [tenantId, cidr],
        tenantId,
      );
      return {
        cidr,
        affectedUsersCount: res.rows.length,
        affectedUsersSample: res.rows.map((r) => ({ id: r.id, email: r.email, fullName: r.full_name || r.email })),
        sharedNetworkWarning: res.rows.length >= 2,
        wouldAffectCallerIp: ipMatchesCidr(callerIp, cidr),
        callerIp,
        hasActiveEmergencyAllowRule: hasAllow,
      };
    }

    return {
      cidr,
      affectedUsersCount: 0,
      affectedUsersSample: [],
      sharedNetworkWarning: false,
      wouldAffectCallerIp: ipMatchesCidr(callerIp, cidr),
      callerIp,
      hasActiveEmergencyAllowRule: hasAllow,
    };
  }

  async getGlobalSettings(tenantId: string): Promise<SecurityGlobalSettingsRecord> {
    const fallback: SecurityGlobalSettingsRecord = {
      tenantId,
      enforceAllowlist: false,
      blockUnknownDevices: false,
      requireMfaOnUntrustedDevice: false,
      preventAdminLockout: true,
      auditRetentionDays: 365,
      updatedBy: null,
      updatedAt: new Date().toISOString(),
    };
    if (!this.isAvailable()) return this.settingsMem.get(tenantId) || fallback;

    try {
      const res = await this.dbService!.query<Record<string, unknown>>(
        `SELECT * FROM security_global_settings WHERE tenant_id = $1 LIMIT 1`,
        [tenantId],
        tenantId,
      );
      if (!res.rows[0]) return fallback;
      const r = res.rows[0];
      return {
        tenantId: String(r.tenant_id),
        enforceAllowlist: Boolean(r.enforce_allowlist),
        blockUnknownDevices: Boolean(r.block_unknown_devices),
        requireMfaOnUntrustedDevice: Boolean(r.require_mfa_on_untrusted_device),
        preventAdminLockout: Boolean(r.prevent_admin_lockout),
        auditRetentionDays: Number(r.audit_retention_days || 365),
        updatedBy: r.updated_by ? String(r.updated_by) : null,
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    } catch {
      return this.settingsMem.get(tenantId) || fallback;
    }
  }

  async upsertGlobalSettings(tenantId: string, actorId: string, patch: Partial<SecurityGlobalSettingsRecord>): Promise<SecurityGlobalSettingsRecord> {
    const current = await this.getGlobalSettings(tenantId);
    const merged: SecurityGlobalSettingsRecord = { ...current, ...patch, tenantId, updatedBy: actorId, updatedAt: new Date().toISOString() };
    this.settingsMem.set(tenantId, merged);
    if (!this.isAvailable()) return merged;

    await this.dbService!.query(
      `INSERT INTO security_global_settings (
         tenant_id, enforce_allowlist, block_unknown_devices, require_mfa_on_untrusted_device,
         prevent_admin_lockout, audit_retention_days, updated_by, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
       ON CONFLICT (tenant_id) DO UPDATE SET
         enforce_allowlist = EXCLUDED.enforce_allowlist,
         block_unknown_devices = EXCLUDED.block_unknown_devices,
         require_mfa_on_untrusted_device = EXCLUDED.require_mfa_on_untrusted_device,
         prevent_admin_lockout = EXCLUDED.prevent_admin_lockout,
         audit_retention_days = EXCLUDED.audit_retention_days,
         updated_by = EXCLUDED.updated_by,
         updated_at = NOW()`,
      [tenantId, merged.enforceAllowlist, merged.blockUnknownDevices, merged.requireMfaOnUntrustedDevice, merged.preventAdminLockout, merged.auditRetentionDays, actorId],
      tenantId,
    );
    return merged;
  }

  private mapPolicyRow(r: Record<string, unknown>): SecurityAccessPolicyRecord {
    const parseArr = <T>(val: unknown): T[] => (Array.isArray(val) ? (val as T[]) : []);
    return {
      id: String(r.id),
      tenantId: String(r.tenant_id),
      name: String(r.name),
      description: r.description ? String(r.description) : null,
      effect: (String(r.effect) as SecurityAccessPolicyRecord['effect']),
      priority: Number(r.priority || 100),
      isEnabled: Boolean(r.is_enabled),
      roles: parseArr<string>(r.roles),
      departmentIds: parseArr<string>(r.department_ids),
      branchIds: parseArr<string>(r.branch_ids),
      userIds: parseArr<string>(r.user_ids),
      trustedNetworkIds: parseArr<string>(r.trusted_network_ids),
      ipCidrs: parseArr<string>(r.ip_cidrs),
      requireTrustedDevice: Boolean(r.require_trusted_device),
      allowedDays: parseArr<number>(r.allowed_days),
      allowedStartTime: r.allowed_start_time ? String(r.allowed_start_time) : null,
      allowedEndTime: r.allowed_end_time ? String(r.allowed_end_time) : null,
      timezone: String(r.timezone || 'UTC'),
      createdBy: r.created_by ? String(r.created_by) : null,
      approvedBy: r.approved_by ? String(r.approved_by) : null,
      createdAt: new Date(String(r.created_at)).toISOString(),
      updatedAt: new Date(String(r.updated_at)).toISOString(),
    };
  }

  async listPolicies(tenantId: string): Promise<SecurityAccessPolicyRecord[]> {
    if (!this.isAvailable()) {
      return Array.from(this.policiesMem.get(tenantId)?.values() || []).sort((a, b) => a.priority - b.priority);
    }
    const [res, roleLookup] = await Promise.all([
      this.dbService!.query<Record<string, unknown>>(
        `SELECT * FROM security_access_policies WHERE tenant_id = $1 ORDER BY priority ASC, created_at DESC`,
        [tenantId],
        tenantId,
      ),
      this.loadRoleNameLookup(tenantId),
    ]);
    return res.rows.map((r) => this.attachRoleNames(this.mapPolicyRow(r), roleLookup));
  }

  async createPolicy(tenantId: string, actorId: string, input: Omit<SecurityAccessPolicyRecord, 'id' | 'tenantId' | 'createdAt' | 'updatedAt' | 'createdBy'>): Promise<SecurityAccessPolicyRecord> {
    const id = `secpol_${crypto.randomBytes(8).toString('hex')}`;
    const nowIso = new Date().toISOString();
    const rec: SecurityAccessPolicyRecord = { ...input, id, tenantId, createdBy: actorId, createdAt: nowIso, updatedAt: nowIso };
    if (!this.isAvailable()) {
      const map = this.policiesMem.get(tenantId) || new Map<string, SecurityAccessPolicyRecord>();
      map.set(id, rec);
      this.policiesMem.set(tenantId, map);
      return rec;
    }
    await this.dbService!.query(
      `INSERT INTO security_access_policies (
         id, tenant_id, name, description, effect, priority, is_enabled,
         roles, department_ids, branch_ids, user_ids, trusted_network_ids, ip_cidrs,
         require_trusted_device, allowed_days, allowed_start_time, allowed_end_time,
         timezone, created_by, approved_by, created_at, updated_at
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9::jsonb,$10::jsonb,$11::jsonb,$12::jsonb,$13::jsonb,$14,$15::jsonb,$16,$17,$18,$19,$20,NOW(),NOW())`,
      [
        id, tenantId, rec.name, rec.description || null, rec.effect, rec.priority, rec.isEnabled,
        JSON.stringify(rec.roles), JSON.stringify(rec.departmentIds), JSON.stringify(rec.branchIds),
        JSON.stringify(rec.userIds), JSON.stringify(rec.trustedNetworkIds), JSON.stringify(rec.ipCidrs),
        rec.requireTrustedDevice, JSON.stringify(rec.allowedDays), rec.allowedStartTime || null,
        rec.allowedEndTime || null, rec.timezone, actorId, rec.approvedBy || null,
      ],
      tenantId,
    );
    const roleLookup = await this.loadRoleNameLookup(tenantId);
    return this.attachRoleNames(rec, roleLookup);
  }

  async updatePolicy(tenantId: string, id: string, patch: Partial<SecurityAccessPolicyRecord>): Promise<SecurityAccessPolicyRecord> {
    if (!this.isAvailable()) {
      const map = this.policiesMem.get(tenantId);
      const cur = map?.get(id);
      if (!cur) throw new NotFoundException(`Security access policy '${id}' not found`);
      const next = { ...cur, ...patch, updatedAt: new Date().toISOString() };
      map!.set(id, next);
      return next;
    }
    const existingList = await this.listPolicies(tenantId);
    const existing = existingList.find((p) => p.id === id);
    if (!existing) throw new NotFoundException(`Security access policy '${id}' not found`);
    const next = { ...existing, ...patch, updatedAt: new Date().toISOString() };
    await this.dbService!.query(
      `UPDATE security_access_policies SET
         name = $3, description = $4, effect = $5, priority = $6, is_enabled = $7,
         roles = $8::jsonb, department_ids = $9::jsonb, branch_ids = $10::jsonb, user_ids = $11::jsonb,
         trusted_network_ids = $12::jsonb, ip_cidrs = $13::jsonb, require_trusted_device = $14,
         allowed_days = $15::jsonb, allowed_start_time = $16, allowed_end_time = $17,
         timezone = $18, approved_by = $19, updated_at = NOW()
       WHERE tenant_id = $1 AND id = $2`,
      [
        tenantId, id, next.name, next.description || null, next.effect, next.priority, next.isEnabled,
        JSON.stringify(next.roles), JSON.stringify(next.departmentIds), JSON.stringify(next.branchIds),
        JSON.stringify(next.userIds), JSON.stringify(next.trustedNetworkIds), JSON.stringify(next.ipCidrs),
        next.requireTrustedDevice, JSON.stringify(next.allowedDays), next.allowedStartTime || null,
        next.allowedEndTime || null, next.timezone, next.approvedBy || null,
      ],
      tenantId,
    );
    const roleLookup = await this.loadRoleNameLookup(tenantId);
    return this.attachRoleNames(next, roleLookup);
  }

  private async loadRoleNameLookup(tenantId: string): Promise<Map<string, string>> {
    const map = new Map<string, string>();
    if (!this.isAvailable()) return map;
    const res = await this.dbService!
      .query<{ id: string; code: string | null; name: string }>(
        `SELECT id, code, name FROM roles WHERE (tenant_id = $1 OR tenant_id = 'system') AND deleted_at IS NULL`,
        [tenantId],
        tenantId,
      )
      .catch(() => ({ rows: [] as Array<{ id: string; code: string | null; name: string }> }));
    for (const r of res.rows) {
      map.set(r.id, r.name);
      if (r.code) map.set(r.code, r.name);
      map.set(r.name.toLowerCase(), r.name);
    }
    return map;
  }

  private attachRoleNames(
    policy: SecurityAccessPolicyRecord,
    lookup: Map<string, string>,
  ): SecurityAccessPolicyRecord {
    const roleNames = Array.from(
      new Set(
        (policy.roles || [])
          .map((token) => lookup.get(token) || lookup.get(token.toLowerCase()) || (!token.startsWith('role_') ? token : ''))
          .filter(Boolean),
      ),
    );
    return { ...policy, roleNames };
  }

  async deletePolicy(tenantId: string, id: string): Promise<void> {
    if (!this.isAvailable()) {
      if (!this.policiesMem.get(tenantId)?.delete(id)) throw new NotFoundException(`Policy '${id}' not found`);
      return;
    }
    const res = await this.dbService!.query(`DELETE FROM security_access_policies WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    if (!res.rowCount) throw new NotFoundException(`Policy '${id}' not found`);
  }
}
