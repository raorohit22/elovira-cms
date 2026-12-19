/**
 * @fileoverview Backwards-Compatible Security Operations Facade (Module 37)
 * @module modules/security-ops/security-ops.service
 * @description
 * Preserves existing `/security-ops/*` REST endpoints while delegating IP rule evaluation,
 * CIDR matching, and alert persistence to `SecurityIpPolicyRepository` & `NetworkAccessService`.
 */

import { BadRequestException, Injectable, Logger, NotFoundException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { RequestContext } from '../../common/context/request-context';
import { parseIpOrCidr } from '../../common/utils/ip-network.helper';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { CreateAlertDto } from './dtos/create-alert.dto';
import { CreateIpRuleDto } from './dtos/create-ip-rule.dto';
import { SecurityIpPolicyRepository } from './repositories/security-ip-policy.repository';
import { NetworkAccessService } from './services/network-access.service';
import { IpRuleRecord, SecurityAlertRecord } from './security-ops.types';

@Injectable()
export class SecurityOpsService {
  private readonly logger = new Logger(SecurityOpsService.name);
  private readonly alerts = new Map<string, Map<string, SecurityAlertRecord>>();
  private fallbackRepo?: SecurityIpPolicyRepository;

  constructor(
    @Optional() private readonly dbService?: DatabaseService,
    @Optional() private readonly ipPolicyRepo?: SecurityIpPolicyRepository,
    @Optional() private readonly networkAccessService?: NetworkAccessService,
  ) {}

  private getRepo(): SecurityIpPolicyRepository {
    if (this.ipPolicyRepo) return this.ipPolicyRepo;
    if (!this.fallbackRepo) {
      this.fallbackRepo = new SecurityIpPolicyRepository(this.dbService);
    }
    return this.fallbackRepo;
  }

  async addIpRule(tenantId: string, dto: CreateIpRuleDto): Promise<IpRuleRecord> {
    const parsed = parseIpOrCidr(dto.ipAddress);
    if (!parsed) {
      throw new BadRequestException('Invalid IPv4, IPv6, or CIDR address');
    }

    const created = await this.getRepo().createRule({
      tenantId,
      ipAddress: parsed.isRange ? parsed.canonicalCidr : parsed.address,
      cidr: parsed.canonicalCidr,
      ipVersion: parsed.version,
      action: dto.action,
      ruleMode: parsed.isRange ? 'cidr_range' : 'single_ip',
      scope: 'tenant',
      reason: dto.reason,
      expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
      createdBy: RequestContext.getUserId() || null,
    });

    return {
      id: created.id,
      ipAddress: created.ipAddress,
      action: created.action,
      reason: created.reason,
      expiresAt: created.expiresAt ? new Date(created.expiresAt) : undefined,
      tenantId: created.tenantId,
      createdAt: new Date(created.createdAt),
    };
  }

  async listIpRules(tenantId: string): Promise<IpRuleRecord[]> {
    const rows = await this.getRepo().listRules(tenantId);
    return rows.map((r) => ({
      id: r.id,
      ipAddress: r.ipAddress,
      action: r.action,
      reason: r.reason,
      expiresAt: r.expiresAt ? new Date(r.expiresAt) : undefined,
      tenantId: r.tenantId,
      createdAt: new Date(r.createdAt),
    }));
  }

  async isIpBlocked(tenantId: string, ip: string): Promise<boolean> {
    if (this.networkAccessService) {
      const check = await this.networkAccessService.evaluateAccess({ tenantId, clientIp: ip });
      return !check.allowed && check.code === 'IP_BLOCKED';
    }
    const matches = await this.getRepo().findMatchingActiveRules(ip, tenantId);
    return matches.some((m) => m.action === 'block');
  }

  async updateIpRule(
    tenantId: string,
    ruleId: string,
    patch: { ipAddress?: string; reason?: string; action?: 'block' | 'allow' },
  ): Promise<IpRuleRecord> {
    const nextPatch: Record<string, unknown> = {
      reason: patch.reason?.trim(),
      action: patch.action,
    };
    if (patch.ipAddress) {
      const parsed = parseIpOrCidr(patch.ipAddress);
      if (!parsed) throw new BadRequestException('Invalid IPv4, IPv6, or CIDR address');
      nextPatch.ipAddress = parsed.isRange ? parsed.canonicalCidr : parsed.address;
      nextPatch.cidr = parsed.canonicalCidr;
      nextPatch.ipVersion = parsed.version;
    }
    const updated = await this.getRepo().updateRule(tenantId, ruleId, nextPatch);
    return {
      id: updated.id,
      ipAddress: updated.ipAddress,
      action: updated.action,
      reason: updated.reason,
      expiresAt: updated.expiresAt ? new Date(updated.expiresAt) : undefined,
      tenantId: updated.tenantId,
      createdAt: new Date(updated.createdAt),
    };
  }

  async removeIpRule(tenantId: string, ruleId: string): Promise<void> {
    await this.getRepo().deleteRule(tenantId, ruleId);
  }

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
      await this.dbService.query(
        `INSERT INTO security_alerts (id, tenant_id, threat_level, event_type, source_ip, user_id, description, is_resolved, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [alert.id, tenantId, alert.threatLevel, alert.eventType, alert.sourceIp || null, alert.userId || null, alert.description, alert.isResolved, alert.createdAt],
        tenantId,
      );
    } else {
      tenantAlerts.set(alert.id, alert);
    }

    this.logger.warn(`[SecurityOpsService] [${dto.threatLevel.toUpperCase()}] ${dto.eventType}: ${dto.description}`);
    return alert;
  }

  async listAlerts(tenantId: string, unresolvedOnly = false): Promise<SecurityAlertRecord[]> {
    if (this.dbService?.getPool?.()) {
      const sql = unresolvedOnly
        ? `SELECT * FROM security_alerts WHERE tenant_id = $1 AND is_resolved = false ORDER BY created_at DESC`
        : `SELECT * FROM security_alerts WHERE tenant_id = $1 ORDER BY created_at DESC`;
      const res = await this.dbService.query<Record<string, unknown>>(sql, [tenantId], tenantId);
      return res.rows.map((r) => ({
        id: String(r.id),
        threatLevel: String(r.threat_level) as SecurityAlertRecord['threatLevel'],
        eventType: String(r.event_type),
        sourceIp: r.source_ip ? String(r.source_ip) : undefined,
        userId: r.user_id ? String(r.user_id) : undefined,
        description: String(r.description),
        isResolved: Boolean(r.is_resolved),
        resolvedAt: r.resolved_at ? new Date(String(r.resolved_at)) : undefined,
        tenantId: String(r.tenant_id),
        createdAt: new Date(String(r.created_at)),
      }));
    }

    let list = Array.from(this.alerts.get(tenantId)?.values() || []);
    if (unresolvedOnly) list = list.filter((a) => !a.isResolved);
    return list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async resolveAlert(tenantId: string, alertId: string): Promise<SecurityAlertRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<Record<string, unknown>>(
        `UPDATE security_alerts SET is_resolved = true, resolved_at = NOW()
         WHERE tenant_id = $1 AND id = $2 RETURNING *`,
        [tenantId, alertId],
        tenantId,
      );
      if (!res.rows[0]) {
        throw new NotFoundException(`Security alert '${alertId}' not found for tenant '${tenantId}'`);
      }
      const r = res.rows[0];
      return {
        id: String(r.id),
        threatLevel: String(r.threat_level) as SecurityAlertRecord['threatLevel'],
        eventType: String(r.event_type),
        sourceIp: r.source_ip ? String(r.source_ip) : undefined,
        userId: r.user_id ? String(r.user_id) : undefined,
        description: String(r.description),
        isResolved: true,
        resolvedAt: r.resolved_at ? new Date(String(r.resolved_at)) : new Date(),
        tenantId: String(r.tenant_id),
        createdAt: new Date(String(r.created_at)),
      };
    }

    const alert = this.alerts.get(tenantId)?.get(alertId);
    if (!alert) throw new NotFoundException(`Security alert '${alertId}' not found for tenant '${tenantId}'`);
    alert.isResolved = true;
    alert.resolvedAt = new Date();
    return alert;
  }
}
