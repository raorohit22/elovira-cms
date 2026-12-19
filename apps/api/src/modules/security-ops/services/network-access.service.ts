/**
 * @fileoverview Runtime Network Access, Allowlist, Conditional Policy & Account Restriction Enforcer
 * @module modules/security-ops/services/network-access.service
 */

import { Injectable, Logger, Optional } from '@nestjs/common';
import * as dns from 'dns';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { RequestContext } from '../../../common/context/request-context';
import { isAnyCidrMatch, normalizeIp } from '../../../common/utils/ip-network.helper';
import { SecurityIpPolicyRepository } from '../repositories/security-ip-policy.repository';
import { SecurityActivityRepository } from '../repositories/security-activity.repository';
import { ThreatDetectionService } from './threat-detection.service';
import type {
  IpRuleExtendedRecord,
  NetworkEvaluationResult,
  SecurityAccessPolicyRecord,
} from '../security-center.types';

export interface AccessEvaluationInput {
  tenantId?: string;
  clientIp?: string;
  userId?: string;
  roles?: readonly string[];
  branchId?: string;
  departmentIds?: readonly string[];
  deviceId?: string;
  skipPasswordResetCheck?: boolean;
}

function isRuleApplicableToSubject(rule: IpRuleExtendedRecord, subject: AccessEvaluationInput): boolean {
  if (rule.scope === 'user' && rule.targetUserId) {
    return Boolean(subject.userId && rule.targetUserId === subject.userId);
  }
  if (rule.scope === 'branch' && rule.targetBranchId) {
    return Boolean(subject.branchId && rule.targetBranchId === subject.branchId);
  }
  return true;
}

function matchesTimeWindow(policy: SecurityAccessPolicyRecord, now = new Date()): boolean {
  if ((!policy.allowedDays || policy.allowedDays.length === 0) && (!policy.allowedStartTime || !policy.allowedEndTime)) {
    return true;
  }
  try {
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: policy.timezone || 'UTC',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const parts = fmt.formatToParts(now);
    const weekdayMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const wk = weekdayMap[parts.find((p) => p.type === 'weekday')?.value || 'Sun'] ?? now.getUTCDay();
    if (policy.allowedDays.length > 0 && !policy.allowedDays.includes(wk)) return false;
    if (policy.allowedStartTime && policy.allowedEndTime) {
      const hh = parts.find((p) => p.type === 'hour')?.value || '00';
      const mm = parts.find((p) => p.type === 'minute')?.value || '00';
      const cur = `${hh}:${mm}`;
      return cur >= policy.allowedStartTime && cur <= policy.allowedEndTime;
    }
    return true;
  } catch {
    return true;
  }
}

async function resolveReverseDnsOptional(ip: string): Promise<string | null> {
  if (!ip || ip === '127.0.0.1' || ip === '::1') return null;
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), 200);
    dns.reverse(ip, (err, hostnames) => {
      clearTimeout(timer);
      if (err || !hostnames || hostnames.length === 0) resolve(null);
      else resolve(hostnames[0].slice(0, 250));
    });
  });
}

@Injectable()
export class NetworkAccessService {
  private readonly logger = new Logger(NetworkAccessService.name);

  constructor(
    private readonly ipPolicyRepo: SecurityIpPolicyRepository,
    private readonly activityRepo: SecurityActivityRepository,
    private readonly threatDetection: ThreatDetectionService,
    @Optional() private readonly dbService?: DatabaseService,
  ) {}

  /** Evaluates IP denylist, allowlist-only mode, conditional access policies, and account status. */
  async evaluateAccess(subject: AccessEvaluationInput): Promise<NetworkEvaluationResult> {
    const clientIp = normalizeIp(subject.clientIp || RequestContext.getClientIp() || '127.0.0.1') || '127.0.0.1';
    const tenantId = subject.tenantId;

    // 1. Check active CIDR/IP rules ordered most-specific prefix first
    const matches = await this.ipPolicyRepo.findMatchingActiveRules(clientIp, tenantId);
    const scopedMatches = matches.filter((r) => isRuleApplicableToSubject(r, subject));

    // Explicit most-specific rule decides: if narrower CIDR is 'allow' (exception inside blocked range), permit
    const blockRule = scopedMatches.find((r) => r.action === 'block');
    const allowRule = scopedMatches.find((r) => r.action === 'allow');
    const blockMask = blockRule ? Number(blockRule.cidr.split('/')[1] || 32) : -1;
    const allowMask = allowRule ? Number(allowRule.cidr.split('/')[1] || 32) : -1;
    const blockTakesPrecedence = Boolean(blockRule) && (!allowRule || blockMask >= allowMask);

    if (blockRule && blockTakesPrecedence) {
      void this.ipPolicyRepo.incrementRuleHit(blockRule.id);
      return {
        allowed: false,
        code: 'IP_BLOCKED',
        reason: `Access denied from IP ${clientIp}: ${blockRule.reason}`,
        ruleId: blockRule.id,
      };
    }

    // 2. Enforce tenant allowlist-only mode if enabled (with automatic loopback/recovery safety)
    if (tenantId) {
      const globalSettings = await this.ipPolicyRepo.getGlobalSettings(tenantId);
      if (globalSettings.enforceAllowlist && clientIp !== '127.0.0.1' && clientIp !== '::1') {
        if (!allowRule) {
          return {
            allowed: false,
            code: 'ALLOWLIST_REQUIRED',
            reason: `Organization allowlist policy permits access only from trusted clinic networks (caller IP: ${clientIp}).`,
          };
        }
      }

      // 3. Evaluate conditional access policies when authenticated
      if (subject.userId) {
        const policyResult = await this.evaluateConditionalPolicies(tenantId, clientIp, subject);
        if (!policyResult.allowed) return policyResult;
      }
    }

    // 4. Enforce live account status, temporary suspension expiry, and forced password reset
    if (subject.userId && this.dbService?.getPool?.()) {
      const accountCheck = await this.checkLiveAccountStatus(subject.userId, subject.skipPasswordResetCheck);
      if (!accountCheck.allowed) return accountCheck;
    }

    return { allowed: true };
  }

  private async evaluateConditionalPolicies(
    tenantId: string,
    clientIp: string,
    subject: AccessEvaluationInput,
  ): Promise<NetworkEvaluationResult> {
    const policies = (await this.ipPolicyRepo.listPolicies(tenantId)).filter((p) => p.isEnabled);
    if (policies.length === 0) return { allowed: true };

    const trustedNetworks = await this.ipPolicyRepo.listRules(tenantId, { action: 'allow' });
    const deviceTrusted = await this.isDeviceTrusted(tenantId, subject.userId!, subject.deviceId);

    for (const pol of policies) {
      if (pol.userIds.length > 0 && !pol.userIds.includes(subject.userId!)) continue;
      if (pol.roles.length > 0 && !(subject.roles || []).some((r) => pol.roles.includes(r))) continue;
      if (pol.branchIds.length > 0 && (!subject.branchId || !pol.branchIds.includes(subject.branchId))) continue;
      if (
        pol.departmentIds.length > 0 &&
        !(subject.departmentIds || []).some((d) => pol.departmentIds.includes(d))
      ) {
        continue;
      }

      const policyCidrs = [...pol.ipCidrs];
      for (const netId of pol.trustedNetworkIds) {
        const found = trustedNetworks.find((n) => n.id === netId);
        if (found) policyCidrs.push(found.cidr);
      }

      const ipMatches = policyCidrs.length === 0 || isAnyCidrMatch(clientIp, policyCidrs);
      const timeOk = matchesTimeWindow(pol);
      const deviceOk = !pol.requireTrustedDevice || deviceTrusted;

      if (pol.effect === 'deny' && ipMatches && timeOk) {
        return {
          allowed: false,
          code: 'POLICY_DENIED',
          reason: `Access denied by security policy "${pol.name}"`,
          policyId: pol.id,
        };
      }
      if (pol.effect === 'allow' && (!ipMatches || !timeOk || !deviceOk)) {
        return {
          allowed: false,
          code: 'POLICY_DENIED',
          reason: `Access restricted by policy "${pol.name}": authorized network, time window, or trusted device required`,
          policyId: pol.id,
        };
      }
    }

    return { allowed: true };
  }

  private async isDeviceTrusted(tenantId: string, userId: string, deviceId?: string): Promise<boolean> {
    if (!deviceId) return false;
    const devices = await this.activityRepo.listDevices(tenantId, userId);
    return devices.some((d) => (d.id === deviceId || d.deviceFingerprint === deviceId) && d.trusted && !d.revokedAt);
  }

  private async checkLiveAccountStatus(
    userId: string,
    skipPasswordResetCheck?: boolean,
  ): Promise<NetworkEvaluationResult> {
    const res = await this.dbService!.transaction(async (client) => {
      await client.query("SET LOCAL app.bypass_rls = 'on';");
      return client.query<{
        status: string;
        status_reason: string | null;
        suspension_expires_at: Date | null;
        must_change_password: boolean;
      }>(
        `SELECT status, status_reason, suspension_expires_at, must_change_password FROM users WHERE id = $1 LIMIT 1`,
        [userId],
      );
    });
    const row = res.rows[0];
    if (!row) return { allowed: true };

    if (row.status === 'suspended' && row.suspension_expires_at && new Date(row.suspension_expires_at).getTime() <= Date.now()) {
      await this.dbService!.transaction(async (client) => {
        await client.query("SET LOCAL app.bypass_rls = 'on';");
        await client.query(`UPDATE users SET status = 'active', status_reason = NULL, suspended_at = NULL, suspension_expires_at = NULL WHERE id = $1`, [userId]);
        await client.query(`UPDATE user_tenant_memberships SET is_active = true WHERE user_id = $1`, [userId]);
      });
    } else if (row.status !== 'active') {
      return {
        allowed: false,
        code: 'ACCOUNT_SUSPENDED',
        reason: row.status_reason || `Your account is ${row.status}. Contact your clinic administrator.`,
      };
    }

    if (row.must_change_password && !skipPasswordResetCheck) {
      return {
        allowed: false,
        code: 'PASSWORD_RESET_REQUIRED',
        reason: 'Administrator required a password change before continuing.',
      };
    }

    return { allowed: true };
  }

  /** Records login/logout/session event, updates last login telemetry & device row honestly, and evaluates detections. */
  async recordAuthActivity(params: {
    tenantId: string;
    userId?: string | null;
    email?: string | null;
    sessionId?: string | null;
    deviceFingerprint?: string | null;
    isRegisteredToken?: boolean;
    eventType: string;
    status: 'success' | 'failure' | 'blocked';
    failureReason?: string | null;
    branchId?: string | null;
    clientIp?: string | null;
  }): Promise<{ deviceId: string | null }> {
    const clientIp = normalizeIp(params.clientIp || RequestContext.getClientIp() || '127.0.0.1') || '127.0.0.1';
    const ipVersion: 4 | 6 = clientIp.includes(':') ? 6 : 4;
    const telemetry = RequestContext.getDeviceTelemetry();
    const rdns = params.status === 'success' ? await resolveReverseDnsOptional(clientIp) : null;

    let deviceId: string | null = null;
    let isNewDevice = false;

    if (params.userId && params.deviceFingerprint && telemetry && params.status === 'success') {
      const upserted = await this.activityRepo.upsertUserDevice({
        tenantId: params.tenantId,
        userId: params.userId,
        deviceFingerprint: params.deviceFingerprint,
        deviceName: telemetry.deviceLabel,
        deviceType: telemetry.deviceType,
        osName: telemetry.osName,
        osVersion: telemetry.osVersion,
        browserName: telemetry.browserName,
        browserVersion: telemetry.browserVersion,
        isRegisteredToken: Boolean(params.isRegisteredToken),
        ipAddress: clientIp,
        countryCode: telemetry.countryCode,
        city: telemetry.city,
      });
      deviceId = upserted.device.id;
      isNewDevice = upserted.isNewDevice;

      if (this.dbService?.getPool?.()) {
        await this.dbService
          .transaction(async (client) => {
            await client.query("SET LOCAL app.bypass_rls = 'on';");
            await client.query(
              `UPDATE users SET last_login_at = NOW(), last_login_ip = $2::inet, updated_at = NOW() WHERE id = $1`,
              [params.userId, clientIp],
            );
            if (params.sessionId) {
              await client.query(
                `UPDATE sessions SET ip_address = $2, last_ip = $2, user_agent = $3, device_id = $4, country_code = $5, city = $6, updated_at = NOW()
                 WHERE id = $1`,
                [params.sessionId, clientIp, telemetry.userAgent || null, deviceId, telemetry.countryCode, telemetry.city],
              );
            }
          })
          .catch(() => undefined);
      }
    }

    await this.activityRepo.recordLoginEvent({
      tenantId: params.tenantId,
      userId: params.userId || null,
      sessionId: params.sessionId || null,
      deviceId,
      ipAddress: clientIp,
      ipVersion,
      eventType: params.eventType,
      status: params.status,
      failureReason: params.failureReason || null,
      branchId: params.branchId || null,
      userAgent: telemetry?.userAgent || RequestContext.getUserAgent() || null,
      deviceType: telemetry?.deviceType || null,
      osName: telemetry?.osName || null,
      browserName: telemetry?.browserName || null,
      browserVersion: telemetry?.browserVersion || null,
      countryCode: telemetry?.countryCode || null,
      countryName: telemetry?.countryName || null,
      region: telemetry?.region || null,
      city: telemetry?.city || null,
      isp: null,
      asn: null,
      reverseDns: rdns,
      connectionType: null,
      isSuspicious: params.status === 'blocked' || isNewDevice,
      riskScore: params.status === 'blocked' ? 80 : isNewDevice ? 30 : 0,
      metadata: params.email ? { email: params.email } : {},
    });

    await this.threatDetection.evaluateLoginSignals({
      tenantId: params.tenantId,
      userId: params.userId || null,
      email: params.email || null,
      clientIp,
      deviceId,
      branchId: params.branchId || null,
      isNewDevice,
      countryCode: telemetry?.countryCode || null,
      outcome: params.status,
      failureReason: params.failureReason || null,
    });

    return { deviceId };
  }
}
