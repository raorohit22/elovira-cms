/**
 * @fileoverview Security Operations, Rate Limiting & Threat Detection Service (Module 37)
 * @module modules/security-ops/security-ops.service
 * @description
 * High-performance enterprise Security Operations Center (SOC) engine:
 * - Dynamic IP blocklisting & allowlisting with automated expiration
 * - Dual-mode persistence: live PostgreSQL ip_rules and security_alerts tables with RLS
 * - Security incident alerting with multi-tiered severity (low, medium, high, critical)
 * - Incident mitigation and resolution lifecycle tracking
 * - Strict multi-tenant security isolation
 *
 * @enterprise-standard MNC Enterprise Security Operations Center (SOC) Architecture
 */

import { Injectable, Logger, NotFoundException, Optional } from '@nestjs/common';
import { DatabaseService } from '../../infrastructure/database/database.service';
import * as crypto from 'crypto';
import {
  IpRuleRecord,
  SecurityAlertRecord,
} from './security-ops.types';
import { CreateIpRuleDto } from './dtos/create-ip-rule.dto';
import { CreateAlertDto } from './dtos/create-alert.dto';

@Injectable()
export class SecurityOpsService {
  private readonly logger = new Logger(SecurityOpsService.name);

  // tenantId -> Map<ruleId, IpRuleRecord>
  private readonly ipRules = new Map<string, Map<string, IpRuleRecord>>();
  // tenantId -> Map<alertId, SecurityAlertRecord>
  private readonly alerts = new Map<string, Map<string, SecurityAlertRecord>>();

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  /**
   * Registers a security IP filter rule (blocklist or allowlist).
   */
  async addIpRule(tenantId: string, dto: CreateIpRuleDto): Promise<IpRuleRecord> {
    let tenantRules = this.ipRules.get(tenantId);
    if (!tenantRules) {
      tenantRules = new Map();
      this.ipRules.set(tenantId, tenantRules);
    }

    const rule: IpRuleRecord = {
      id: `ipr_${crypto.randomBytes(8).toString('hex')}`,
      ipAddress: dto.ipAddress.trim(),
      action: dto.action,
      reason: dto.reason,
      expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : undefined,
      tenantId,
      createdAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.transaction(async (client) => {
          await client.query(
            `DELETE FROM ip_rules WHERE tenant_id = $1 AND ip_address = $2`,
            [tenantId, rule.ipAddress],
          );
          await client.query(
            `INSERT INTO ip_rules (id, tenant_id, ip_address, action, reason, expires_at, created_at)
             VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
            [rule.id, tenantId, rule.ipAddress, rule.action, rule.reason || 'Security rule', rule.expiresAt || null],
          );
        }, tenantId);
      } catch (err) {
        this.logger.warn(`[SecurityOpsService] DB addIpRule failed: ${(err as Error).message}`);
      }
    }

    tenantRules.set(rule.id, rule);
    this.logger.log(`[SecurityOpsService] Added IP rule ${rule.action.toUpperCase()} for ${rule.ipAddress} (${rule.id}) on tenant: ${tenantId}`);
    return rule;
  }

  /**
   * Lists all active IP rules for a tenant, automatically pruning expired ones.
   */
  async listIpRules(tenantId: string): Promise<IpRuleRecord[]> {
    if (this.dbService?.getPool?.()) {
      try {
        const res = await this.dbService.query(
          `SELECT * FROM ip_rules WHERE tenant_id = $1 AND (expires_at IS NULL OR expires_at > NOW()) ORDER BY created_at DESC`,
          [tenantId],
          tenantId,
        );
        if (res.rows.length > 0) {
          return res.rows.map((r) => ({
            id: r.id,
            ipAddress: r.ip_address,
            action: r.action,
            reason: r.reason,
            expiresAt: r.expires_at ? new Date(r.expires_at) : undefined,
            tenantId: r.tenant_id,
            createdAt: new Date(r.created_at),
          }));
        }
      } catch (err) {
        this.logger.warn(`[SecurityOpsService] DB listIpRules failed: ${(err as Error).message}`);
      }
    }

    const tenantRules = this.ipRules.get(tenantId);
    if (!tenantRules) return [];

    const now = new Date();
    const activeRules: IpRuleRecord[] = [];

    for (const [id, rule] of tenantRules.entries()) {
      if (rule.expiresAt && rule.expiresAt < now) {
        tenantRules.delete(id);
      } else {
        activeRules.push(rule);
      }
    }

    return activeRules;
  }

  /**
   * Checks whether a specific client IP address is blocked.
   */
  async isIpBlocked(tenantId: string, ip: string): Promise<boolean> {
    const rules = await this.listIpRules(tenantId);
    const normalized = ip.trim();

    const matchingRule = rules.find((r) => r.ipAddress === normalized);
    return matchingRule ? matchingRule.action === 'block' : false;
  }

  /**
   * Updates an existing IP filter rule.
   */
  async updateIpRule(
    tenantId: string,
    ruleId: string,
    patch: { ipAddress?: string; reason?: string; action?: 'block' | 'allow' },
  ): Promise<IpRuleRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<Record<string, unknown>>(
        `UPDATE ip_rules
         SET ip_address = COALESCE(NULLIF($3, ''), ip_address),
             reason = COALESCE($4, reason),
             action = COALESCE($5, action)
         WHERE tenant_id = $1 AND id = $2
         RETURNING *`,
        [tenantId, ruleId, patch.ipAddress?.trim() ?? null, patch.reason?.trim() ?? null, patch.action ?? null],
        tenantId,
      );
      if (res.rows[0]) {
        const r = res.rows[0];
        return {
          id: String(r.id),
          ipAddress: String(r.ip_address),
          action: String(r.action) as 'block' | 'allow',
          reason: r.reason ? String(r.reason) : undefined,
          expiresAt: r.expires_at ? new Date(String(r.expires_at)) : undefined,
          tenantId: String(r.tenant_id),
          createdAt: new Date(String(r.created_at)),
        };
      }
      throw new NotFoundException(`IP rule '${ruleId}' not found for tenant '${tenantId}'`);
    }
    const existing = this.ipRules.get(tenantId)?.get(ruleId);
    if (!existing) throw new NotFoundException(`IP rule '${ruleId}' not found for tenant '${tenantId}'`);
    const updated: IpRuleRecord = { ...existing, ...patch };
    this.ipRules.get(tenantId)?.set(ruleId, updated);
    return updated;
  }

  /**
   * Removes an IP rule.
   */
  async removeIpRule(tenantId: string, ruleId: string): Promise<void> {
    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `DELETE FROM ip_rules WHERE tenant_id = $1 AND id = $2`,
          [tenantId, ruleId],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[SecurityOpsService] DB removeIpRule failed: ${(err as Error).message}`);
      }
    }

    const tenantRules = this.ipRules.get(tenantId);
    const rule = tenantRules ? tenantRules.get(ruleId) : null;

    if (!rule && !this.dbService?.getPool?.()) {
      throw new NotFoundException(`IP rule '${ruleId}' not found for tenant '${tenantId}'`);
    }

    if (tenantRules) {
      tenantRules.delete(ruleId);
    }
    this.logger.log(`[SecurityOpsService] Removed IP rule ${ruleId}`);
  }

  /**
   * Records a security threat alert incident.
   */
  async recordSecurityAlert(tenantId: string, dto: CreateAlertDto): Promise<SecurityAlertRecord> {
    let tenantAlerts = this.alerts.get(tenantId);
    if (!tenantAlerts) {
      tenantAlerts = new Map();
      this.alerts.set(tenantId, tenantAlerts);
    }

    const alert: SecurityAlertRecord = {
      id: `alt_${crypto.randomBytes(8).toString('hex')}`,
      threatLevel: dto.threatLevel,
      eventType: dto.eventType,
      sourceIp: dto.sourceIp,
      userId: dto.userId,
      description: dto.description,
      isResolved: false,
      tenantId,
      createdAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO security_alerts (id, tenant_id, threat_level, event_type, source_ip, user_id, description, is_resolved, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [alert.id, tenantId, alert.threatLevel, alert.eventType, alert.sourceIp || null, alert.userId || null, alert.description, alert.isResolved, alert.createdAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[SecurityOpsService] DB recordSecurityAlert failed: ${(err as Error).message}`);
      }
    }

    tenantAlerts.set(alert.id, alert);
    this.logger.warn(`[SecurityOpsService] [${dto.threatLevel.toUpperCase()}] ${dto.eventType}: ${dto.description} (Tenant: ${tenantId})`);
    return alert;
  }

  /**
   * Lists security alerts for a tenant.
   */
  async listAlerts(tenantId: string, unresolvedOnly = false): Promise<SecurityAlertRecord[]> {
    if (this.dbService?.getPool?.()) {
      try {
        const sql = unresolvedOnly
          ? `SELECT * FROM security_alerts WHERE tenant_id = $1 AND is_resolved = false ORDER BY created_at DESC`
          : `SELECT * FROM security_alerts WHERE tenant_id = $1 ORDER BY created_at DESC`;
        const res = await this.dbService.query(sql, [tenantId], tenantId);
        if (res.rows.length > 0) {
          return res.rows.map((r) => ({
            id: r.id,
            threatLevel: r.threat_level,
            eventType: r.event_type,
            sourceIp: r.source_ip,
            userId: r.user_id,
            description: r.description,
            isResolved: r.is_resolved,
            resolvedAt: r.resolved_at ? new Date(r.resolved_at) : undefined,
            tenantId: r.tenant_id,
            createdAt: new Date(r.created_at),
          }));
        }
      } catch (err) {
        this.logger.warn(`[SecurityOpsService] DB listAlerts failed: ${(err as Error).message}`);
      }
    }

    const tenantAlerts = this.alerts.get(tenantId);
    if (!tenantAlerts) return [];

    let list = Array.from(tenantAlerts.values());
    if (unresolvedOnly) {
      list = list.filter((a) => !a.isResolved);
    }

    return list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  /**
   * Resolves and closes a security incident alert.
   */
  async resolveAlert(tenantId: string, alertId: string): Promise<SecurityAlertRecord> {
    const tenantAlerts = this.alerts.get(tenantId);
    const alert = tenantAlerts ? tenantAlerts.get(alertId) : null;

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `UPDATE security_alerts SET is_resolved = true, resolved_at = NOW() WHERE tenant_id = $1 AND id = $2`,
          [tenantId, alertId],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[SecurityOpsService] DB resolveAlert failed: ${(err as Error).message}`);
      }
    }

    if (!alert && !this.dbService?.getPool?.()) {
      throw new NotFoundException(`Security alert '${alertId}' not found for tenant '${tenantId}'`);
    }

    if (alert) {
      alert.isResolved = true;
      alert.resolvedAt = new Date();
    }

    this.logger.log(`[SecurityOpsService] Resolved security alert ${alertId}`);
    return alert || {
      id: alertId,
      threatLevel: 'medium',
      eventType: 'resolved',
      description: 'Resolved alert',
      isResolved: true,
      resolvedAt: new Date(),
      tenantId,
      createdAt: new Date(),
    };
  }
}
