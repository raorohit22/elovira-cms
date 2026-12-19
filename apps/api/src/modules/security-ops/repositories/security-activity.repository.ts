/**
 * @fileoverview Repository for Login/IP Events, Device Telemetry, Detection Rules & Security Events
 * @module modules/security-ops/repositories/security-activity.repository
 */

import { Injectable, Logger, NotFoundException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import type {
  EventSeverity,
  InvestigationStatus,
  SecurityDetectionRuleRecord,
  SecurityEventRecord,
  UserDeviceRecord,
  UserLoginEventRecord,
} from '../security-center.types';

const DEFAULT_DETECTION_RULES: Array<Omit<SecurityDetectionRuleRecord, 'id' | 'tenantId' | 'updatedAt' | 'updatedBy'>> = [
  { ruleKey: 'brute_force_ip', name: 'Repeated Failed Logins per IP', description: 'Triggers when a single IP fails login multiple times within window.', threshold: 5, windowMinutes: 15, severity: 'high', isEnabled: true, autoBlockEnabled: false, blockDurationMinutes: 60 },
  { ruleKey: 'multi_account_one_ip', name: 'Credential Stuffing Across Accounts', description: 'Triggers when one IP attempts login against multiple distinct accounts.', threshold: 4, windowMinutes: 15, severity: 'high', isEnabled: true, autoBlockEnabled: false, blockDurationMinutes: 60 },
  { ruleKey: 'blocked_ip_probe', name: 'Traffic From Blocked IP', description: 'Alerts whenever an active denylisted IP or CIDR probes authentication or APIs.', threshold: 1, windowMinutes: 15, severity: 'medium', isEnabled: true, autoBlockEnabled: false, blockDurationMinutes: 60 },
  { ruleKey: 'unrecognized_device', name: 'Login From Unrecognized Device', description: 'Logs informational or low alert on first sign-in from a new registered device cookie.', threshold: 1, windowMinutes: 60, severity: 'low', isEnabled: true, autoBlockEnabled: false, blockDurationMinutes: 60 },
  { ruleKey: 'frequent_ip_change', name: 'Rapid IP Switching', description: 'Alerts when one account logs in from too many distinct IPs in a short window.', threshold: 4, windowMinutes: 30, severity: 'medium', isEnabled: true, autoBlockEnabled: false, blockDurationMinutes: 60 },
  { ruleKey: 'off_hours_access', name: 'Off-Hours Authentication', description: 'Flags logins occurring outside clinic operating hours (22:00-06:00 UTC) when enabled.', threshold: 1, windowMinutes: 60, severity: 'informational', isEnabled: false, autoBlockEnabled: false, blockDurationMinutes: 60 },
];

@Injectable()
export class SecurityActivityRepository {
  private readonly logger = new Logger(SecurityActivityRepository.name);
  private readonly loginEventsMem: UserLoginEventRecord[] = [];
  private readonly devicesMem = new Map<string, UserDeviceRecord>();
  private readonly rulesMem = new Map<string, Map<string, SecurityDetectionRuleRecord>>();
  private readonly eventsMem: SecurityEventRecord[] = [];

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  isAvailable(): boolean {
    return Boolean(this.dbService?.getPool?.());
  }

  async recordLoginEvent(entry: Omit<UserLoginEventRecord, 'id' | 'createdAt'>): Promise<UserLoginEventRecord> {
    const rec: UserLoginEventRecord = {
      ...entry,
      id: `lev_${crypto.randomBytes(8).toString('hex')}`,
      createdAt: new Date().toISOString(),
    };
    this.loginEventsMem.unshift(rec);
    if (this.loginEventsMem.length > 2000) this.loginEventsMem.pop();
    if (!this.isAvailable()) return rec;

    try {
      await this.dbService!.transaction(async (client) => {
        await client.query("SET LOCAL app.bypass_rls = 'on';");
        await client.query(
          `INSERT INTO user_login_events (
             id, tenant_id, user_id, session_id, device_id, ip_address, ip_version,
             event_type, status, failure_reason, branch_id, user_agent, device_type,
             os_name, browser_name, browser_version, country_code, country_name, region, city,
             isp, asn, reverse_dns, connection_type, is_suspicious, risk_score, metadata, created_at
           ) VALUES ($1,$2,$3,$4,$5,$6::inet,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27::jsonb,NOW())`,
          [
            rec.id, rec.tenantId, rec.userId || null, rec.sessionId || null, rec.deviceId || null,
            rec.ipAddress, rec.ipVersion, rec.eventType, rec.status, rec.failureReason || null,
            rec.branchId || null, rec.userAgent || null, rec.deviceType || null, rec.osName || null,
            rec.browserName || null, rec.browserVersion || null, rec.countryCode || null,
            rec.countryName || null, rec.region || null, rec.city || null, rec.isp || null,
            rec.asn || null, rec.reverseDns || null, rec.connectionType || null,
            rec.isSuspicious, rec.riskScore, JSON.stringify(rec.metadata || {}),
          ],
        );
      });
    } catch (err) {
      this.logger.warn(`[SecurityActivityRepo] recordLoginEvent fallback: ${(err as Error).message}`);
    }
    return rec;
  }

  async listLoginEvents(
    tenantId: string,
    filters: { userId?: string; ipAddress?: string; eventType?: string; status?: string; search?: string; branchId?: string; from?: string; to?: string; page?: number; limit?: number },
  ): Promise<{ items: UserLoginEventRecord[]; total: number }> {
    const page = Math.max(1, filters.page || 1);
    const limit = Math.min(100, Math.max(1, filters.limit || 25));
    const offset = (page - 1) * limit;

    if (!this.isAvailable()) {
      const filtered = this.loginEventsMem.filter((e) => {
        if (e.tenantId !== tenantId) return false;
        if (filters.userId && e.userId !== filters.userId) return false;
        if (filters.ipAddress && e.ipAddress !== filters.ipAddress) return false;
        if (filters.eventType && e.eventType !== filters.eventType) return false;
        if (filters.status && e.status !== filters.status) return false;
        if (filters.branchId && e.branchId !== filters.branchId) return false;
        return true;
      });
      return { items: filtered.slice(offset, offset + limit), total: filtered.length };
    }

    const conds: string[] = ['e.tenant_id = $1'];
    const params: unknown[] = [tenantId];
    if (filters.userId) { params.push(filters.userId); conds.push(`e.user_id = $${params.length}`); }
    if (filters.ipAddress) { params.push(filters.ipAddress); conds.push(`host(e.ip_address) = $${params.length}`); }
    if (filters.eventType) { params.push(filters.eventType); conds.push(`e.event_type = $${params.length}`); }
    if (filters.status) { params.push(filters.status); conds.push(`e.status = $${params.length}`); }
    if (filters.branchId) { params.push(filters.branchId); conds.push(`e.branch_id = $${params.length}`); }
    if (filters.from) { params.push(filters.from); conds.push(`e.created_at >= $${params.length}::timestamptz`); }
    if (filters.to) { params.push(filters.to); conds.push(`e.created_at <= $${params.length}::timestamptz`); }
    if (filters.search) {
      params.push(`%${filters.search.toLowerCase()}%`);
      conds.push(`(LOWER(COALESCE(u.email,'')) LIKE $${params.length} OR LOWER(CONCAT(COALESCE(u.first_name,''),' ',COALESCE(u.last_name,''))) LIKE $${params.length} OR host(e.ip_address) LIKE $${params.length})`);
    }
    const whereSql = conds.join(' AND ');

    const countRes = await this.dbService!.query<{ cnt: string }>(
      `SELECT COUNT(*)::text AS cnt FROM user_login_events e LEFT JOIN users u ON u.id = e.user_id WHERE ${whereSql}`,
      params,
      tenantId,
    );
    const dataRes = await this.dbService!.query<Record<string, unknown>>(
      `SELECT e.*, host(e.ip_address) AS ip_str, u.email AS user_email,
              TRIM(CONCAT(u.first_name, ' ', u.last_name)) AS user_full_name, b.name AS branch_name
       FROM user_login_events e
       LEFT JOIN users u ON u.id = e.user_id
       LEFT JOIN cln_branches b ON b.id = e.branch_id
       WHERE ${whereSql}
       ORDER BY e.created_at DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset],
      tenantId,
    );

    return {
      total: Number(countRes.rows[0]?.cnt || 0),
      items: dataRes.rows.map((r) => ({
        id: String(r.id),
        tenantId: String(r.tenant_id),
        userId: r.user_id ? String(r.user_id) : null,
        userFullName: r.user_full_name ? String(r.user_full_name) : null,
        userEmail: r.user_email ? String(r.user_email) : null,
        sessionId: r.session_id ? String(r.session_id) : null,
        deviceId: r.device_id ? String(r.device_id) : null,
        ipAddress: String(r.ip_str || r.ip_address),
        ipVersion: Number(r.ip_version) === 6 ? 6 : 4,
        eventType: String(r.event_type),
        status: String(r.status),
        failureReason: r.failure_reason ? String(r.failure_reason) : null,
        branchId: r.branch_id ? String(r.branch_id) : null,
        branchName: r.branch_name ? String(r.branch_name) : null,
        userAgent: r.user_agent ? String(r.user_agent) : null,
        deviceType: r.device_type ? String(r.device_type) : null,
        osName: r.os_name ? String(r.os_name) : null,
        browserName: r.browser_name ? String(r.browser_name) : null,
        browserVersion: r.browser_version ? String(r.browser_version) : null,
        countryCode: r.country_code ? String(r.country_code) : null,
        countryName: r.country_name ? String(r.country_name) : null,
        region: r.region ? String(r.region) : null,
        city: r.city ? String(r.city) : null,
        isp: r.isp ? String(r.isp) : null,
        asn: r.asn ? String(r.asn) : null,
        reverseDns: r.reverse_dns ? String(r.reverse_dns) : null,
        connectionType: r.connection_type ? String(r.connection_type) : null,
        isSuspicious: Boolean(r.is_suspicious),
        riskScore: Number(r.risk_score || 0),
        metadata: (r.metadata as Record<string, unknown>) || {},
        createdAt: new Date(String(r.created_at)).toISOString(),
      })),
    };
  }

  async upsertUserDevice(input: {
    tenantId: string;
    userId: string;
    deviceFingerprint: string;
    deviceName: string;
    deviceType: string;
    osName: string;
    osVersion: string | null;
    browserName: string;
    browserVersion: string | null;
    isRegisteredToken: boolean;
    ipAddress: string;
    countryCode: string | null;
    city: string | null;
  }): Promise<{ device: UserDeviceRecord; isNewDevice: boolean }> {
    const id = `dev_${crypto.createHash('sha256').update(`${input.userId}:${input.deviceFingerprint}`).digest('hex').slice(0, 16)}`;
    const nowIso = new Date().toISOString();

    if (!this.isAvailable()) {
      const existed = this.devicesMem.has(id);
      const cur = this.devicesMem.get(id);
      const rec: UserDeviceRecord = {
        id,
        tenantId: input.tenantId,
        userId: input.userId,
        deviceFingerprint: input.deviceFingerprint,
        deviceName: cur?.deviceName || input.deviceName,
        deviceType: input.deviceType,
        osName: input.osName,
        osVersion: input.osVersion,
        browserName: input.browserName,
        browserVersion: input.browserVersion,
        isRegisteredToken: input.isRegisteredToken,
        ipAddress: input.ipAddress,
        city: input.city,
        country: input.countryCode,
        trusted: cur?.trusted ?? false,
        trustedBy: cur?.trustedBy ?? null,
        trustedAt: cur?.trustedAt ?? null,
        revokedAt: cur?.revokedAt ?? null,
        lastActiveAt: nowIso,
        createdAt: cur?.createdAt || nowIso,
      };
      this.devicesMem.set(id, rec);
      return { device: rec, isNewDevice: !existed };
    }

    return this.dbService!.transaction(async (client) => {
      await client.query("SET LOCAL app.bypass_rls = 'on';");
      const prevRes = await client.query<{ cnt: string }>(`SELECT COUNT(*)::text AS cnt FROM user_devices WHERE user_id = $1`, [input.userId]);
      const hadAnyBefore = Number(prevRes.rows[0]?.cnt || 0) > 0;
      const existing = await client.query<Record<string, unknown>>(`SELECT * FROM user_devices WHERE id = $1 LIMIT 1`, [id]);
      const isNewDevice = hadAnyBefore && existing.rows.length === 0;

      const res = await client.query<Record<string, unknown>>(
        `INSERT INTO user_devices (
           id, tenant_id, user_id, device_fingerprint, device_name, device_type,
           os_name, os_version, browser_name, browser_version, is_registered_token,
           ip_address, country, city, trusted, last_active_at, created_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,false,NOW(),NOW())
         ON CONFLICT (id) DO UPDATE SET
           device_type = EXCLUDED.device_type,
           os_name = EXCLUDED.os_name,
           os_version = EXCLUDED.os_version,
           browser_name = EXCLUDED.browser_name,
           browser_version = EXCLUDED.browser_version,
           ip_address = EXCLUDED.ip_address,
           country = COALESCE(EXCLUDED.country, user_devices.country),
           city = COALESCE(EXCLUDED.city, user_devices.city),
           revoked_at = NULL,
           last_active_at = NOW()
         RETURNING *`,
        [
          id, input.tenantId, input.userId, input.deviceFingerprint, input.deviceName, input.deviceType,
          input.osName, input.osVersion, input.browserName, input.browserVersion, input.isRegisteredToken,
          input.ipAddress, input.countryCode, input.city,
        ],
      );
      return { device: this.mapDeviceRow(res.rows[0]), isNewDevice };
    });
  }

  private mapDeviceRow(r: Record<string, unknown>): UserDeviceRecord {
    return {
      id: String(r.id),
      tenantId: String(r.tenant_id),
      userId: String(r.user_id),
      userFullName: r.user_full_name ? String(r.user_full_name) : null,
      userEmail: r.user_email ? String(r.user_email) : null,
      deviceFingerprint: String(r.device_fingerprint),
      deviceName: r.device_name ? String(r.device_name) : null,
      deviceType: String(r.device_type || 'desktop'),
      osName: r.os_name ? String(r.os_name) : null,
      osVersion: r.os_version ? String(r.os_version) : null,
      browserName: r.browser_name ? String(r.browser_name) : null,
      browserVersion: r.browser_version ? String(r.browser_version) : null,
      isRegisteredToken: Boolean(r.is_registered_token),
      ipAddress: String(r.ip_address),
      city: r.city ? String(r.city) : null,
      country: r.country ? String(r.country) : null,
      trusted: Boolean(r.trusted),
      trustedBy: r.trusted_by ? String(r.trusted_by) : null,
      trustedAt: r.trusted_at ? new Date(String(r.trusted_at)).toISOString() : null,
      revokedAt: r.revoked_at ? new Date(String(r.revoked_at)).toISOString() : null,
      lastActiveAt: new Date(String(r.last_active_at)).toISOString(),
      createdAt: new Date(String(r.created_at)).toISOString(),
    };
  }

  async listDevices(tenantId: string, userId?: string): Promise<UserDeviceRecord[]> {
    if (!this.isAvailable()) {
      return Array.from(this.devicesMem.values()).filter((d) => d.tenantId === tenantId && (!userId || d.userId === userId));
    }
    const res = await this.dbService!.query<Record<string, unknown>>(
      `SELECT d.*, u.email AS user_email, TRIM(CONCAT(u.first_name,' ',u.last_name)) AS user_full_name
       FROM user_devices d
       LEFT JOIN users u ON u.id = d.user_id
       WHERE d.tenant_id = $1 AND ($2::varchar IS NULL OR d.user_id = $2)
       ORDER BY d.last_active_at DESC LIMIT 200`,
      [tenantId, userId || null],
      tenantId,
    );
    return res.rows.map((r) => this.mapDeviceRow(r));
  }

  async setDeviceTrust(tenantId: string, deviceId: string, trusted: boolean, actorId: string): Promise<UserDeviceRecord> {
    if (!this.isAvailable()) {
      const d = this.devicesMem.get(deviceId);
      if (!d || d.tenantId !== tenantId) throw new NotFoundException(`Device '${deviceId}' not found`);
      d.trusted = trusted;
      d.trustedBy = actorId;
      d.trustedAt = trusted ? new Date().toISOString() : null;
      return d;
    }
    const res = await this.dbService!.query<Record<string, unknown>>(
      `UPDATE user_devices
       SET trusted = $3, trusted_by = $4, trusted_at = CASE WHEN $3 THEN NOW() ELSE NULL END
       WHERE tenant_id = $1 AND id = $2
       RETURNING *`,
      [tenantId, deviceId, trusted, actorId],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Device '${deviceId}' not found`);
    return this.mapDeviceRow(res.rows[0]);
  }

  async removeDevice(tenantId: string, deviceId: string): Promise<void> {
    if (!this.isAvailable()) {
      const d = this.devicesMem.get(deviceId);
      if (!d || d.tenantId !== tenantId) throw new NotFoundException(`Device '${deviceId}' not found`);
      this.devicesMem.delete(deviceId);
      return;
    }
    const res = await this.dbService!.query(`DELETE FROM user_devices WHERE tenant_id = $1 AND id = $2`, [tenantId, deviceId], tenantId);
    if (!res.rowCount) throw new NotFoundException(`Device '${deviceId}' not found`);
  }

  async getDetectionRules(tenantId: string): Promise<SecurityDetectionRuleRecord[]> {
    if (!this.isAvailable()) {
      const map = this.rulesMem.get(tenantId) || new Map<string, SecurityDetectionRuleRecord>();
      if (map.size === 0) {
        for (const base of DEFAULT_DETECTION_RULES) {
          map.set(base.ruleKey, { ...base, id: `sdr_${base.ruleKey}`, tenantId, updatedBy: null, updatedAt: new Date().toISOString() });
        }
        this.rulesMem.set(tenantId, map);
      }
      return Array.from(map.values());
    }

    const res = await this.dbService!.query<Record<string, unknown>>(
      `SELECT * FROM security_detection_rules WHERE tenant_id = $1 ORDER BY rule_key ASC`,
      [tenantId],
      tenantId,
    );
    const byKey = new Map(res.rows.map((r) => [String(r.rule_key), r]));
    const output: SecurityDetectionRuleRecord[] = [];
    for (const def of DEFAULT_DETECTION_RULES) {
      const row = byKey.get(def.ruleKey);
      output.push(
        row
          ? {
              id: String(row.id),
              tenantId,
              ruleKey: String(row.rule_key),
              name: String(row.name),
              description: String(row.description),
              threshold: Number(row.threshold),
              windowMinutes: Number(row.window_minutes),
              severity: String(row.severity) as EventSeverity,
              isEnabled: Boolean(row.is_enabled),
              autoBlockEnabled: Boolean(row.auto_block_enabled),
              blockDurationMinutes: Number(row.block_duration_minutes),
              updatedBy: row.updated_by ? String(row.updated_by) : null,
              updatedAt: new Date(String(row.updated_at)).toISOString(),
            }
          : { ...def, id: `sdr_${def.ruleKey}`, tenantId, updatedBy: null, updatedAt: new Date().toISOString() },
      );
    }
    return output;
  }

  async updateDetectionRule(
    tenantId: string,
    ruleKey: string,
    actorId: string,
    patch: Partial<SecurityDetectionRuleRecord>,
  ): Promise<SecurityDetectionRuleRecord> {
    const all = await this.getDetectionRules(tenantId);
    const target = all.find((r) => r.ruleKey === ruleKey);
    if (!target) throw new NotFoundException(`Detection rule '${ruleKey}' not found`);
    const merged = { ...target, ...patch, updatedBy: actorId, updatedAt: new Date().toISOString() };
    const map = this.rulesMem.get(tenantId) || new Map<string, SecurityDetectionRuleRecord>();
    map.set(ruleKey, merged);
    this.rulesMem.set(tenantId, map);

    if (this.isAvailable()) {
      await this.dbService!.query(
        `INSERT INTO security_detection_rules (
           id, tenant_id, rule_key, name, description, threshold, window_minutes,
           severity, is_enabled, auto_block_enabled, block_duration_minutes, updated_by, updated_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,NOW())
         ON CONFLICT (tenant_id, rule_key) DO UPDATE SET
           threshold = EXCLUDED.threshold, window_minutes = EXCLUDED.window_minutes,
           severity = EXCLUDED.severity, is_enabled = EXCLUDED.is_enabled,
           auto_block_enabled = EXCLUDED.auto_block_enabled,
           block_duration_minutes = EXCLUDED.block_duration_minutes,
           updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
        [
          `sdr_${tenantId}_${ruleKey}`, tenantId, ruleKey, merged.name, merged.description,
          merged.threshold, merged.windowMinutes, merged.severity, merged.isEnabled,
          merged.autoBlockEnabled, merged.blockDurationMinutes, actorId,
        ],
        tenantId,
      );
    }
    return merged;
  }

  async recordSecurityEvent(entry: Omit<SecurityEventRecord, 'id' | 'createdAt' | 'investigationStatus'> & { investigationStatus?: InvestigationStatus }): Promise<SecurityEventRecord> {
    const rec: SecurityEventRecord = {
      ...entry,
      id: `sevt_${crypto.randomBytes(8).toString('hex')}`,
      investigationStatus: entry.investigationStatus || 'open',
      createdAt: new Date().toISOString(),
    };
    this.eventsMem.unshift(rec);
    if (this.eventsMem.length > 1000) this.eventsMem.pop();
    if (!this.isAvailable()) return rec;

    try {
      await this.dbService!.transaction(async (client) => {
        await client.query("SET LOCAL app.bypass_rls = 'on';");
        await client.query(
          `INSERT INTO security_events (
             id, tenant_id, rule_key, classification, severity, user_id, source_ip,
             device_id, branch_id, reason, recommended_action, investigation_status, metadata, created_at
           ) VALUES ($1,$2,$3,$4,$5,$6,$7::inet,$8,$9,$10,$11,$12,$13::jsonb,NOW())`,
          [
            rec.id, rec.tenantId, rec.ruleKey || null, rec.classification, rec.severity,
            rec.userId || null, rec.sourceIp || null, rec.deviceId || null, rec.branchId || null,
            rec.reason, rec.recommendedAction || null, rec.investigationStatus, JSON.stringify(rec.metadata || {}),
          ],
        );
      });
    } catch (err) {
      this.logger.warn(`[SecurityActivityRepo] recordSecurityEvent fallback: ${(err as Error).message}`);
    }
    return rec;
  }

  async listSecurityEvents(tenantId: string, filters?: { severity?: string; status?: string }): Promise<SecurityEventRecord[]> {
    if (!this.isAvailable()) {
      return this.eventsMem
        .filter((e) => e.tenantId === tenantId)
        .filter((e) => (filters?.severity ? e.severity === filters.severity : true))
        .filter((e) => (filters?.status ? e.investigationStatus === filters.status : true));
    }
    const res = await this.dbService!.query<Record<string, unknown>>(
      `SELECT e.*, host(e.source_ip) AS ip_str, u.email AS user_email, TRIM(CONCAT(u.first_name,' ',u.last_name)) AS user_full_name
       FROM security_events e
       LEFT JOIN users u ON u.id = e.user_id
       WHERE e.tenant_id = $1
         AND ($2::varchar IS NULL OR e.severity = $2)
         AND ($3::varchar IS NULL OR e.investigation_status = $3)
       ORDER BY e.created_at DESC LIMIT 200`,
      [tenantId, filters?.severity || null, filters?.status || null],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: String(r.id),
      tenantId: String(r.tenant_id),
      ruleKey: r.rule_key ? String(r.rule_key) : null,
      classification: String(r.classification),
      severity: String(r.severity) as EventSeverity,
      userId: r.user_id ? String(r.user_id) : null,
      userFullName: r.user_full_name ? String(r.user_full_name) : null,
      userEmail: r.user_email ? String(r.user_email) : null,
      sourceIp: r.ip_str ? String(r.ip_str) : null,
      deviceId: r.device_id ? String(r.device_id) : null,
      branchId: r.branch_id ? String(r.branch_id) : null,
      reason: String(r.reason),
      recommendedAction: r.recommended_action ? String(r.recommended_action) : null,
      investigationStatus: String(r.investigation_status) as InvestigationStatus,
      investigatedBy: r.investigated_by ? String(r.investigated_by) : null,
      investigatedAt: r.investigated_at ? new Date(String(r.investigated_at)).toISOString() : null,
      investigationNotes: r.investigation_notes ? String(r.investigation_notes) : null,
      metadata: (r.metadata as Record<string, unknown>) || {},
      createdAt: new Date(String(r.created_at)).toISOString(),
    }));
  }

  async investigateEvent(
    tenantId: string,
    id: string,
    actorId: string,
    status: InvestigationStatus,
    notes?: string,
  ): Promise<SecurityEventRecord> {
    if (!this.isAvailable()) {
      const evt = this.eventsMem.find((e) => e.id === id && e.tenantId === tenantId);
      if (!evt) throw new NotFoundException(`Security event '${id}' not found`);
      evt.investigationStatus = status;
      evt.investigatedBy = actorId;
      evt.investigatedAt = new Date().toISOString();
      evt.investigationNotes = notes || null;
      return evt;
    }
    const res = await this.dbService!.query<Record<string, unknown>>(
      `UPDATE security_events
       SET investigation_status = $3, investigated_by = $4, investigated_at = NOW(), investigation_notes = COALESCE($5, investigation_notes)
       WHERE tenant_id = $1 AND id = $2
       RETURNING *, host(source_ip) AS ip_str`,
      [tenantId, id, status, actorId, notes || null],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Security event '${id}' not found`);
    const r = res.rows[0];
    return {
      id: String(r.id),
      tenantId: String(r.tenant_id),
      ruleKey: r.rule_key ? String(r.rule_key) : null,
      classification: String(r.classification),
      severity: String(r.severity) as EventSeverity,
      userId: r.user_id ? String(r.user_id) : null,
      sourceIp: r.ip_str ? String(r.ip_str) : null,
      reason: String(r.reason),
      recommendedAction: r.recommended_action ? String(r.recommended_action) : null,
      investigationStatus: String(r.investigation_status) as InvestigationStatus,
      investigatedBy: actorId,
      investigatedAt: new Date(String(r.investigated_at)).toISOString(),
      investigationNotes: r.investigation_notes ? String(r.investigation_notes) : null,
      metadata: (r.metadata as Record<string, unknown>) || {},
      createdAt: new Date(String(r.created_at)).toISOString(),
    };
  }
}
