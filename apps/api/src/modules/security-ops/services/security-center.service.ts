/**
 * @fileoverview Enterprise Security Center Orchestration Service
 * @module modules/security-ops/services/security-center.service
 */

import { BadRequestException, Injectable, Optional } from '@nestjs/common';
import { RequestContext } from '../../../common/context/request-context';
import { ipMatchesCidr, normalizeIp, parseIpOrCidr } from '../../../common/utils/ip-network.helper';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { RedisService } from '../../../infrastructure/redis/redis.service';
import { AuditService } from '../../audit/audit.service';
import { EventBusService } from '../../events/event-bus.service';
import {
  CreateAccessPolicyDto,
  CreateEnterpriseIpRuleDto,
  InvestigateEventDto,
  PreviewIpImpactDto,
  SuspendUserDto,
  UnblockIpRuleDto,
  UpdateDetectionRuleDto,
  UpdateEnterpriseIpRuleDto,
  UpdateGlobalSecuritySettingsDto,
} from '../dtos/security-center.dto';
import { SecurityActivityRepository } from '../repositories/security-activity.repository';
import { SecurityDirectoryRepository } from '../repositories/security-directory.repository';
import { SecurityIpPolicyRepository } from '../repositories/security-ip-policy.repository';
import type { IpImpactPreview, IpRuleAssociatedUser, IpRuleExtendedRecord, SecurityDashboardSummary } from '../security-center.types';

const DURATION_MS_MAP: Record<string, number> = {
  '15m': 15 * 60_000,
  '1h': 60 * 60_000,
  '6h': 6 * 60 * 60_000,
  '24h': 24 * 60 * 60_000,
  '7d': 7 * 24 * 60 * 60_000,
  '30d': 30 * 24 * 60 * 60_000,
};

function resolveExpiresAt(preset?: string, customExpiresAt?: string | null): Date | null {
  if (preset === 'permanent') return null;
  if (preset && DURATION_MS_MAP[preset]) {
    return new Date(Date.now() + DURATION_MS_MAP[preset]);
  }
  if (customExpiresAt) {
    const dt = new Date(customExpiresAt);
    if (Number.isNaN(dt.getTime())) {
      throw new BadRequestException('Invalid expiration timestamp');
    }
    return dt;
  }
  return null;
}

@Injectable()
export class SecurityCenterService {
  constructor(
    private readonly ipPolicyRepo: SecurityIpPolicyRepository,
    private readonly activityRepo: SecurityActivityRepository,
    private readonly directoryRepo: SecurityDirectoryRepository,
    @Optional() private readonly redisService?: RedisService,
    @Optional() private readonly dbService?: DatabaseService,
    @Optional() private readonly auditService?: AuditService,
    @Optional() private readonly eventBus?: EventBusService,
  ) {}

  async getDashboard(tenantId: string): Promise<SecurityDashboardSummary> {
    const [base, events, rules] = await Promise.all([
      this.directoryRepo.getDashboardData(tenantId),
      this.activityRepo.listSecurityEvents(tenantId),
      this.ipPolicyRepo.listRules(tenantId),
    ]);
    return {
      ...base,
      recentSecurityEvents: events.slice(0, 15),
      activeRestrictions: rules.filter((r) => r.status === 'active').slice(0, 15),
    };
  }

  async listUsers(
    tenantId: string,
    opts?: { search?: string; status?: string; branchId?: string; page?: number; limit?: number },
  ) {
    return this.directoryRepo.listUsersSecurityDirectory(tenantId, opts);
  }

  async getUserSecurityProfile(tenantId: string, userId: string) {
    const profile = await this.directoryRepo.getUserSecurityProfile(tenantId, userId);
    profile.devices = await this.activityRepo.listDevices(tenantId, userId);
    return profile;
  }

  async listActivity(
    tenantId: string,
    filters: {
      userId?: string;
      ipAddress?: string;
      eventType?: string;
      status?: string;
      search?: string;
      branchId?: string;
      from?: string;
      to?: string;
      page?: number;
      limit?: number;
    },
  ) {
    return this.activityRepo.listLoginEvents(tenantId, filters);
  }

  async previewIpImpact(tenantId: string, dto: PreviewIpImpactDto, callerIpOverride?: string): Promise<IpImpactPreview> {
    const parsed = parseIpOrCidr(dto.ipAddress);
    if (!parsed) {
      throw new BadRequestException('Invalid IPv4, IPv6, or CIDR notation (e.g. 192.168.1.10 or 192.168.1.0/24)');
    }
    const callerIp = normalizeIp(callerIpOverride || RequestContext.getClientIp() || '127.0.0.1') || '127.0.0.1';
    const base = await this.ipPolicyRepo.previewCidrImpact(tenantId, parsed.canonicalCidr, callerIp);
    return { ...base, ipVersion: parsed.version, isRange: parsed.isRange };
  }

  async listIpRules(tenantId: string, includeInactive = false, ruleMode?: 'single_ip' | 'cidr_range' | 'trusted_network') {
    const rules = await this.ipPolicyRepo.listRules(tenantId, { includeInactive, ruleMode });
    if (this.ipPolicyRepo.isAvailable()) {
      return rules;
    }
    // Enrich in-memory rules with matching user authentication events when DB pool is unavailable
    const { items: events } = await this.activityRepo.listLoginEvents(tenantId, { limit: 500 });
    return rules.map((rule) => {
      const seenByUser = new Map<string, IpRuleAssociatedUser>();
      for (const evt of events) {
        if (!evt.userId || !ipMatchesCidr(evt.ipAddress, rule.cidr)) continue;
        if (!seenByUser.has(evt.userId)) {
          seenByUser.set(evt.userId, {
            id: evt.userId,
            fullName: evt.userFullName || evt.userEmail || evt.userId,
            email: evt.userEmail || '',
            lastSeenAt: evt.createdAt,
          });
        }
      }
      const list = Array.from(seenByUser.values());
      return {
        ...rule,
        associatedUsers: list.slice(0, 5),
        associatedUsersCount: list.length,
      };
    });
  }

  async createIpRule(
    tenantId: string,
    actorId: string,
    dto: CreateEnterpriseIpRuleDto,
    callerIpOverride?: string,
  ): Promise<IpRuleExtendedRecord> {
    const parsed = parseIpOrCidr(dto.ipAddress);
    if (!parsed) {
      throw new BadRequestException('Invalid IPv4, IPv6, or CIDR range');
    }
    const callerIp = normalizeIp(callerIpOverride || RequestContext.getClientIp() || '127.0.0.1') || '127.0.0.1';
    const scope = dto.scope || (dto.targetUserId ? 'user' : dto.targetBranchId ? 'branch' : 'tenant');
    const ruleMode = dto.ruleMode || (parsed.isRange ? 'cidr_range' : 'single_ip');
    const expiresAt = resolveExpiresAt(dto.durationPreset, dto.expiresAt);
    const startsAt = dto.startsAt ? new Date(dto.startsAt) : null;
    const reviewAt = dto.reviewAt ? new Date(dto.reviewAt) : null;

    if (dto.action === 'block') {
      const impact = await this.ipPolicyRepo.previewCidrImpact(tenantId, parsed.canonicalCidr, callerIp);
      const settings = await this.ipPolicyRepo.getGlobalSettings(tenantId);

      // Admin Self-Lockout Prevention: block cannot target caller's active management IP without emergency allow
      const targetsCallerUser = scope !== 'user' || dto.targetUserId === actorId;
      if (settings.preventAdminLockout && impact.wouldAffectCallerIp && targetsCallerUser && !impact.hasActiveEmergencyAllowRule) {
        throw new BadRequestException({
          message: `Admin Lockout Protection: blocking ${parsed.canonicalCidr} would lock out your current workstation IP (${callerIp}). Add a trusted management allow rule first.`,
          code: 'ADMIN_LOCKOUT_PREVENTED',
        });
      }

      // Shared Clinic Network Warning: require explicit confirmation when multiple staff share this IP/CIDR
      if (scope !== 'user' && impact.sharedNetworkWarning && !dto.confirmSharedNetworkBlock) {
        throw new BadRequestException({
          message: `Shared Clinic Network Warning: ${impact.affectedUsersCount} clinic users recently authenticated from ${parsed.canonicalCidr}. Confirm shared network impact before blocking.`,
          code: 'SHARED_NETWORK_CONFIRMATION_REQUIRED',
          affectedUsersCount: impact.affectedUsersCount,
          affectedUsersSample: impact.affectedUsersSample,
        });
      }
    }

    const created = await this.ipPolicyRepo.createRule({
      tenantId,
      ipAddress: parsed.isRange ? parsed.canonicalCidr : parsed.address,
      cidr: parsed.canonicalCidr,
      ipVersion: parsed.version,
      action: dto.action,
      ruleMode,
      scope,
      targetUserId: dto.targetUserId || null,
      targetBranchId: dto.targetBranchId || null,
      networkName: dto.networkName || null,
      reason: dto.reason.trim(),
      description: dto.description?.trim() || null,
      startsAt,
      expiresAt,
      reviewAt,
      createdBy: actorId,
      approvedBy: dto.action === 'allow' || ruleMode === 'trusted_network' ? actorId : null,
    });

    await this.auditService?.log({
      actorId,
      explicitTenantId: tenantId,
      action: dto.action === 'block' ? 'security:ip_blocked' : 'security:ip_allowed',
      resource: 'ip_rules',
      resourceId: created.id,
      afterState: { cidr: created.cidr, action: created.action, scope: created.scope, reason: created.reason, expiresAt: created.expiresAt },
    });
    if (dto.action === 'block') {
      this.eventBus?.publish(
        'security.alert.triggered',
        {
          eventType: 'IP Blocked',
          ruleId: created.id,
          ipAddress: created.cidr,
          branchId: created.targetBranchId || undefined,
          notifyUserId: created.targetUserId || undefined,
          summary: `IP rule blocked ${created.cidr} (${created.scope}): ${created.reason}`,
        },
        tenantId,
      ).catch(() => undefined);
    }
    return created;
  }

  async updateIpRule(tenantId: string, actorId: string, id: string, dto: UpdateEnterpriseIpRuleDto): Promise<IpRuleExtendedRecord> {
    const patch: Partial<IpRuleExtendedRecord> = {};
    if (dto.ipAddress) {
      const parsed = parseIpOrCidr(dto.ipAddress);
      if (!parsed) throw new BadRequestException('Invalid IPv4, IPv6, or CIDR range');
      patch.ipAddress = parsed.isRange ? parsed.canonicalCidr : parsed.address;
      patch.cidr = parsed.canonicalCidr;
      patch.ipVersion = parsed.version;
    }
    if (dto.action) patch.action = dto.action;
    if (dto.reason) patch.reason = dto.reason.trim();
    if (dto.description !== undefined) patch.description = dto.description;
    if (dto.networkName !== undefined) patch.networkName = dto.networkName;
    if (dto.scope) patch.scope = dto.scope;
    if (dto.targetBranchId !== undefined) patch.targetBranchId = dto.targetBranchId;
    if (dto.expiresAt !== undefined) patch.expiresAt = dto.expiresAt;
    if (dto.reviewAt !== undefined) patch.reviewAt = dto.reviewAt;
    if (dto.approve) patch.approvedBy = actorId;

    const updated = await this.ipPolicyRepo.updateRule(tenantId, id, patch);
    await this.auditService?.log({
      actorId,
      explicitTenantId: tenantId,
      action: 'security:ip_rule_updated',
      resource: 'ip_rules',
      resourceId: id,
      afterState: patch as Record<string, unknown>,
    });
    return updated;
  }

  async unblockIpRule(tenantId: string, actorId: string, id: string, dto: UnblockIpRuleDto) {
    const updated = await this.ipPolicyRepo.unblockRule(tenantId, id, actorId, dto.reason.trim());
    await this.auditService?.log({
      actorId,
      explicitTenantId: tenantId,
      action: 'security:ip_unblocked',
      resource: 'ip_rules',
      resourceId: id,
      details: { cidr: updated.cidr, reason: dto.reason.trim() },
    });
    return updated;
  }

  async deleteIpRule(tenantId: string, actorId: string, id: string): Promise<void> {
    await this.ipPolicyRepo.deleteRule(tenantId, id);
    await this.auditService?.log({
      actorId,
      explicitTenantId: tenantId,
      action: 'security:ip_rule_deleted',
      resource: 'ip_rules',
      resourceId: id,
    });
  }

  async getGlobalSettings(tenantId: string) {
    return this.ipPolicyRepo.getGlobalSettings(tenantId);
  }

  async updateGlobalSettings(
    tenantId: string,
    actorId: string,
    dto: UpdateGlobalSecuritySettingsDto,
    callerIpOverride?: string,
  ) {
    if (dto.enforceAllowlist) {
      const callerIp = normalizeIp(callerIpOverride || RequestContext.getClientIp() || '127.0.0.1') || '127.0.0.1';
      if (callerIp !== '127.0.0.1' && callerIp !== '::1') {
        const matches = await this.ipPolicyRepo.findMatchingActiveRules(callerIp, tenantId);
        const hasCallerAllow = matches.some((r) => r.action === 'allow' && r.status === 'active');
        if (!hasCallerAllow) {
          throw new BadRequestException({
            message: `Admin Lockout Protection: register an active allow rule or trusted clinic network covering your IP (${callerIp}) before enabling Allowlist-Only mode.`,
            code: 'ADMIN_LOCKOUT_PREVENTED',
          });
        }
      }
    }
    const prev = await this.ipPolicyRepo.getGlobalSettings(tenantId);
    const updated = await this.ipPolicyRepo.upsertGlobalSettings(tenantId, actorId, dto);
    await this.auditService?.log({
      actorId,
      explicitTenantId: tenantId,
      action: 'security:global_policy_updated',
      resource: 'security_global_settings',
      resourceId: tenantId,
      beforeState: prev as unknown as Record<string, unknown>,
      afterState: updated as unknown as Record<string, unknown>,
    });
    return updated;
  }

  async listPolicies(tenantId: string) {
    return this.ipPolicyRepo.listPolicies(tenantId);
  }

  async createPolicy(tenantId: string, actorId: string, dto: CreateAccessPolicyDto) {
    const cidrs = (dto.ipCidrs || []).map((c) => {
      const p = parseIpOrCidr(c);
      if (!p) throw new BadRequestException(`Invalid CIDR '${c}' in policy`);
      return p.canonicalCidr;
    });
    const created = await this.ipPolicyRepo.createPolicy(tenantId, actorId, {
      name: dto.name.trim(),
      description: dto.description?.trim() || null,
      effect: dto.effect,
      priority: dto.priority ?? 100,
      isEnabled: dto.isEnabled ?? true,
      roles: dto.roles || [],
      departmentIds: dto.departmentIds || [],
      branchIds: dto.branchIds || [],
      userIds: dto.userIds || [],
      trustedNetworkIds: dto.trustedNetworkIds || [],
      ipCidrs: cidrs,
      requireTrustedDevice: Boolean(dto.requireTrustedDevice),
      allowedDays: dto.allowedDays || [],
      allowedStartTime: dto.allowedStartTime || null,
      allowedEndTime: dto.allowedEndTime || null,
      timezone: dto.timezone || 'UTC',
      approvedBy: actorId,
    });
    await this.auditService?.log({
      actorId,
      explicitTenantId: tenantId,
      action: 'security:access_policy_created',
      resource: 'security_access_policies',
      resourceId: created.id,
      afterState: { name: created.name, effect: created.effect, priority: created.priority },
    });
    return created;
  }

  async updatePolicy(tenantId: string, actorId: string, id: string, dto: Partial<CreateAccessPolicyDto>) {
    const patch: Record<string, unknown> = { ...dto };
    if (dto.ipCidrs) {
      patch.ipCidrs = dto.ipCidrs.map((c) => {
        const p = parseIpOrCidr(c);
        if (!p) throw new BadRequestException(`Invalid CIDR '${c}' in policy`);
        return p.canonicalCidr;
      });
    }
    const updated = await this.ipPolicyRepo.updatePolicy(tenantId, id, patch);
    await this.auditService?.log({
      actorId,
      explicitTenantId: tenantId,
      action: 'security:access_policy_updated',
      resource: 'security_access_policies',
      resourceId: id,
    });
    return updated;
  }

  async deletePolicy(tenantId: string, actorId: string, id: string): Promise<void> {
    await this.ipPolicyRepo.deletePolicy(tenantId, id);
    await this.auditService?.log({
      actorId,
      explicitTenantId: tenantId,
      action: 'security:access_policy_deleted',
      resource: 'security_access_policies',
      resourceId: id,
    });
  }

  async listDevices(tenantId: string, userId?: string) {
    return this.activityRepo.listDevices(tenantId, userId);
  }

  async setDeviceTrust(tenantId: string, actorId: string, deviceId: string, trusted: boolean) {
    const updated = await this.activityRepo.setDeviceTrust(tenantId, deviceId, trusted, actorId);
    await this.auditService?.log({
      actorId,
      explicitTenantId: tenantId,
      action: trusted ? 'security:device_trusted' : 'security:device_untrusted',
      resource: 'user_devices',
      resourceId: deviceId,
      details: { userId: updated.userId, deviceName: updated.deviceName },
    });
    return updated;
  }

  async deleteDevice(tenantId: string, actorId: string, deviceId: string) {
    await this.activityRepo.removeDevice(tenantId, deviceId);
    await this.auditService?.log({
      actorId,
      explicitTenantId: tenantId,
      action: 'security:device_removed',
      resource: 'user_devices',
      resourceId: deviceId,
    });
  }

  async listEvents(tenantId: string, filters?: { severity?: string; status?: string }) {
    return this.activityRepo.listSecurityEvents(tenantId, filters);
  }

  async investigateEvent(tenantId: string, actorId: string, id: string, dto: InvestigateEventDto) {
    const updated = await this.activityRepo.investigateEvent(tenantId, id, actorId, dto.investigationStatus, dto.investigationNotes);
    await this.auditService?.log({
      actorId,
      explicitTenantId: tenantId,
      action: 'security:event_investigated',
      resource: 'security_events',
      resourceId: id,
      afterState: { investigationStatus: dto.investigationStatus },
    });
    return updated;
  }

  async listDetectionRules(tenantId: string) {
    return this.activityRepo.getDetectionRules(tenantId);
  }

  async updateDetectionRule(tenantId: string, actorId: string, ruleKey: string, dto: UpdateDetectionRuleDto) {
    const updated = await this.activityRepo.updateDetectionRule(tenantId, ruleKey, actorId, dto);
    await this.auditService?.log({
      actorId,
      explicitTenantId: tenantId,
      action: 'security:detection_rule_updated',
      resource: 'security_detection_rules',
      resourceId: ruleKey,
      afterState: dto as Record<string, unknown>,
    });
    return updated;
  }

  async suspendUser(tenantId: string, actorId: string, targetUserId: string, dto: SuspendUserDto) {
    if (actorId === targetUserId) {
      throw new BadRequestException('Cannot suspend or deactivate your own active administrator account');
    }
    const action = dto.permanentDeactivate ? 'deactivate' : 'suspend';
    const expiresAt = !dto.permanentDeactivate && dto.expiresAt ? new Date(dto.expiresAt) : null;
    const { revokedSessionIds } = await this.directoryRepo.applyAccountRestriction({
      tenantId,
      userId: targetUserId,
      action,
      reason: dto.reason.trim(),
      actorId,
      actorIp: RequestContext.getClientIp(),
      expiresAt,
    });
    await this.revokeRedisSessions(tenantId, targetUserId, revokedSessionIds);
    await this.activityRepo.recordLoginEvent({
      tenantId,
      userId: targetUserId,
      ipAddress: RequestContext.getClientIp() || '127.0.0.1',
      ipVersion: 4,
      eventType: 'account_restricted',
      status: 'blocked',
      failureReason: dto.reason.trim(),
      isSuspicious: true,
      riskScore: 70,
      metadata: { action, actorId },
    });
    await this.auditService?.log({
      actorId,
      explicitTenantId: tenantId,
      action: `security:account_${action}`,
      resource: 'users',
      resourceId: targetUserId,
      details: { reason: dto.reason.trim(), revokedSessions: revokedSessionIds.length, expiresAt },
    });
    this.eventBus?.publish(
      'security.alert.triggered',
      {
        eventType: action === 'deactivate' ? 'Account Deactivated' : 'Account Suspended',
        entityId: targetUserId,
        targetUserId,
        summary: `Account restriction (${action}) applied to user ${targetUserId}.`,
      },
      tenantId,
    ).catch(() => undefined);
    return { success: true, action, revokedSessionCount: revokedSessionIds.length };
  }

  async restoreUser(tenantId: string, actorId: string, targetUserId: string, reason: string) {
    await this.directoryRepo.applyAccountRestriction({
      tenantId,
      userId: targetUserId,
      action: 'restore',
      reason: reason.trim(),
      actorId,
      actorIp: RequestContext.getClientIp(),
    });
    await this.clearUserLoginLockout(tenantId, targetUserId);
    await this.redisService?.incr(`iam:perm_rev:${tenantId}`, 86400).catch(() => undefined);
    await this.auditService?.log({
      actorId,
      explicitTenantId: tenantId,
      action: 'security:account_restored',
      resource: 'users',
      resourceId: targetUserId,
      details: { reason: reason.trim() },
    });
    return { success: true };
  }

  async unlockUser(tenantId: string, actorId: string, targetUserId: string, reason: string) {
    await this.directoryRepo.applyAccountRestriction({
      tenantId,
      userId: targetUserId,
      action: 'unlock',
      reason: reason.trim(),
      actorId,
      actorIp: RequestContext.getClientIp(),
    });
    await this.clearUserLoginLockout(tenantId, targetUserId);
    await this.auditService?.log({
      actorId,
      explicitTenantId: tenantId,
      action: 'security:account_unlocked',
      resource: 'users',
      resourceId: targetUserId,
      details: { reason: reason.trim() },
    });
    return { success: true };
  }

  async forcePasswordReset(tenantId: string, actorId: string, targetUserId: string, reason: string) {
    await this.directoryRepo.applyAccountRestriction({
      tenantId,
      userId: targetUserId,
      action: 'force_password_reset',
      reason: reason.trim(),
      actorId,
      actorIp: RequestContext.getClientIp(),
    });
    await this.auditService?.log({
      actorId,
      explicitTenantId: tenantId,
      action: 'security:force_password_reset',
      resource: 'users',
      resourceId: targetUserId,
      details: { reason: reason.trim() },
    });
    return { success: true };
  }

  async revokeAllUserSessions(tenantId: string, actorId: string, targetUserId: string, reason: string) {
    const { revokedSessionIds } = await this.directoryRepo.applyAccountRestriction({
      tenantId,
      userId: targetUserId,
      action: 'revoke_sessions',
      reason: reason.trim(),
      actorId,
      actorIp: RequestContext.getClientIp(),
    });
    await this.revokeRedisSessions(tenantId, targetUserId, revokedSessionIds);
    await this.auditService?.log({
      actorId,
      explicitTenantId: tenantId,
      action: 'security:sessions_revoked_all',
      resource: 'sessions',
      resourceId: targetUserId,
      details: { reason: reason.trim(), revokedCount: revokedSessionIds.length },
    });
    return { success: true, revokedCount: revokedSessionIds.length };
  }

  async revokeSingleSession(tenantId: string, actorId: string, sid: string, reason: string) {
    const targetUserId = await this.directoryRepo.revokeSingleSession(tenantId, sid, actorId, reason.trim());
    await this.revokeRedisSessions(tenantId, targetUserId, [sid]);
    await this.auditService?.log({
      actorId,
      explicitTenantId: tenantId,
      action: 'security:session_revoked',
      resource: 'sessions',
      resourceId: sid,
      details: { userId: targetUserId, reason: reason.trim() },
    });
    return { success: true };
  }

  async listSecurityAuditLogs(tenantId: string) {
    if (!this.auditService) return [];
    return this.auditService.listLogs(tenantId);
  }

  private async clearUserLoginLockout(tenantId: string, userId: string): Promise<void> {
    if (!this.redisService || !this.dbService?.getPool?.()) return;
    try {
      const res = await this.dbService.query<{ email: string }>(
        `SELECT email FROM users WHERE id = $1 AND tenant_id = $2 LIMIT 1`,
        [userId, tenantId],
        tenantId,
      );
      const email = res.rows[0]?.email?.toLowerCase();
      if (email) {
        await this.redisService.del(`lockout:${email}`);
        await this.redisService.del(`failed_logins:${email}`);
      }
    } catch {
      // ignore cache clear failure
    }
  }

  private async revokeRedisSessions(tenantId: string, userId: string, sids: string[]): Promise<void> {
    if (!this.redisService) return;
    await this.redisService.incr(`iam:perm_rev:${tenantId}`, 86400).catch(() => undefined);
    for (const sid of sids) {
      const raw = await this.redisService.get(`iam:session:${sid}`).catch(() => null);
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as Record<string, unknown>;
          await this.redisService.set(`iam:session:${sid}`, JSON.stringify({ ...parsed, isRevoked: true, isLocked: false }), 7 * 24 * 3600);
        } catch {
          await this.redisService.del(`iam:session:${sid}`).catch(() => undefined);
        }
      } else {
        await this.redisService.set(
          `iam:session:${sid}`,
          JSON.stringify({ sid, userId, tenantId, isRevoked: true, isLocked: false, lastActivityAt: Date.now(), createdAt: Date.now() }),
          7 * 24 * 3600,
        ).catch(() => undefined);
      }
    }
  }
}
