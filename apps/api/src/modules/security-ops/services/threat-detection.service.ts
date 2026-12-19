/**
 * @fileoverview Configurable Security Event & Anomaly Detection Engine
 * @module modules/security-ops/services/threat-detection.service
 */

import { Injectable, Logger, Optional } from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { parseIpOrCidr } from '../../../common/utils/ip-network.helper';
import { SecurityActivityRepository } from '../repositories/security-activity.repository';
import { SecurityIpPolicyRepository } from '../repositories/security-ip-policy.repository';
import type { SecurityEventRecord } from '../security-center.types';

export interface LoginSignalInput {
  tenantId: string;
  userId?: string | null;
  email?: string | null;
  clientIp: string;
  deviceId?: string | null;
  branchId?: string | null;
  isNewDevice?: boolean;
  countryCode?: string | null;
  outcome: 'success' | 'failure' | 'blocked';
  failureReason?: string | null;
}

@Injectable()
export class ThreatDetectionService {
  private readonly logger = new Logger(ThreatDetectionService.name);

  constructor(
    private readonly activityRepo: SecurityActivityRepository,
    private readonly ipPolicyRepo: SecurityIpPolicyRepository,
    @Optional() private readonly dbService?: DatabaseService,
  ) {}

  /**
   * Evaluates configurable detection rules against live login/IP events without blocking shared NATs blindly.
   */
  async evaluateLoginSignals(input: LoginSignalInput): Promise<SecurityEventRecord[]> {
    const triggered: SecurityEventRecord[] = [];
    const rules = await this.activityRepo.getDetectionRules(input.tenantId);
    const byKey = new Map(rules.map((r) => [r.ruleKey, r]));

    if (input.outcome === 'blocked') {
      const rule = byKey.get('blocked_ip_probe');
      if (rule?.isEnabled) {
        triggered.push(
          await this.activityRepo.recordSecurityEvent({
            tenantId: input.tenantId,
            ruleKey: rule.ruleKey,
            classification: 'BLOCKED_IP_ATTEMPT',
            severity: rule.severity,
            userId: input.userId || null,
            sourceIp: input.clientIp,
            deviceId: input.deviceId || null,
            branchId: input.branchId || null,
            reason: `Access attempt intercepted from blocked IP ${input.clientIp}`,
            recommendedAction: 'Confirm whether IP block remains required or investigate spoof probes.',
            metadata: { email: input.email, failureReason: input.failureReason },
          }),
        );
      }
      return triggered;
    }

    if (input.outcome === 'failure') {
      await this.evaluateFailureRules(input, byKey, triggered);
      return triggered;
    }

    // Successful authentication checks
    const deviceRule = byKey.get('unrecognized_device');
    if (deviceRule?.isEnabled && input.isNewDevice && input.userId) {
      triggered.push(
        await this.activityRepo.recordSecurityEvent({
          tenantId: input.tenantId,
          ruleKey: deviceRule.ruleKey,
          classification: 'UNRECOGNIZED_DEVICE',
          severity: deviceRule.severity,
          userId: input.userId,
          sourceIp: input.clientIp,
          deviceId: input.deviceId || null,
          branchId: input.branchId || null,
          reason: `First sign-in observed from an unrecognized browser/device for user`,
          recommendedAction: 'Verify with staff member and mark device trusted if legitimate.',
          metadata: { email: input.email, countryCode: input.countryCode },
        }),
      );
    }

    const ipSwitchRule = byKey.get('frequent_ip_change');
    if (ipSwitchRule?.isEnabled && input.userId) {
      const distinctIps = await this.countDistinctUserIps(
        input.tenantId,
        input.userId,
        ipSwitchRule.windowMinutes,
      );
      if (distinctIps >= ipSwitchRule.threshold) {
        triggered.push(
          await this.activityRepo.recordSecurityEvent({
            tenantId: input.tenantId,
            ruleKey: ipSwitchRule.ruleKey,
            classification: 'FREQUENT_IP_CHANGE',
            severity: ipSwitchRule.severity,
            userId: input.userId,
            sourceIp: input.clientIp,
            deviceId: input.deviceId || null,
            branchId: input.branchId || null,
            reason: `Account accessed from ${distinctIps} distinct IP addresses in ${ipSwitchRule.windowMinutes}m`,
            recommendedAction: 'Inspect IP timeline and revoke sessions if credentials may be shared or compromised.',
            metadata: { distinctIps, windowMinutes: ipSwitchRule.windowMinutes },
          }),
        );
      }
    }

    const offHoursRule = byKey.get('off_hours_access');
    if (offHoursRule?.isEnabled && input.userId) {
      const utcHour = new Date().getUTCHours();
      if (utcHour >= 22 || utcHour < 6) {
        triggered.push(
          await this.activityRepo.recordSecurityEvent({
            tenantId: input.tenantId,
            ruleKey: offHoursRule.ruleKey,
            classification: 'OFF_HOURS_LOGIN',
            severity: offHoursRule.severity,
            userId: input.userId,
            sourceIp: input.clientIp,
            deviceId: input.deviceId || null,
            reason: `Login observed outside standard hours (${String(utcHour).padStart(2, '0')}:xx UTC)`,
            recommendedAction: 'Review shift schedule before restricting account.',
            metadata: { utcHour },
          }),
        );
      }
    }

    return triggered;
  }

  private async evaluateFailureRules(
    input: LoginSignalInput,
    byKey: Map<string, Awaited<ReturnType<SecurityActivityRepository['getDetectionRules']>>[number]>,
    triggered: SecurityEventRecord[],
  ): Promise<void> {
    const bruteRule = byKey.get('brute_force_ip');
    if (bruteRule?.isEnabled) {
      const failures = await this.countRecentIpFailures(input.tenantId, input.clientIp, bruteRule.windowMinutes);
      if (failures >= bruteRule.threshold) {
        const event = await this.activityRepo.recordSecurityEvent({
          tenantId: input.tenantId,
          ruleKey: bruteRule.ruleKey,
          classification: 'BRUTE_FORCE_IP',
          severity: bruteRule.severity,
          userId: input.userId || null,
          sourceIp: input.clientIp,
          reason: `${failures} failed authentication attempts from IP ${input.clientIp} within ${bruteRule.windowMinutes}m`,
          recommendedAction: 'Review shared-clinic impact before blocking IP or resetting target account.',
          metadata: { failures, windowMinutes: bruteRule.windowMinutes, email: input.email },
        });
        triggered.push(event);

        // Policy-driven optional auto-block (never enabled by default to avoid shared clinic lockouts)
        if (bruteRule.autoBlockEnabled) {
          const parsed = parseIpOrCidr(input.clientIp);
          if (parsed) {
            const impact = await this.ipPolicyRepo.previewCidrImpact(input.tenantId, parsed.canonicalCidr, input.clientIp);
            if (!impact.sharedNetworkWarning) {
              await this.ipPolicyRepo.createRule({
                tenantId: input.tenantId,
                ipAddress: parsed.address,
                cidr: parsed.canonicalCidr,
                ipVersion: parsed.version,
                action: 'block',
                ruleMode: 'single_ip',
                scope: 'tenant',
                reason: `Automated temporary block: ${failures} failed logins in ${bruteRule.windowMinutes}m`,
                expiresAt: new Date(Date.now() + bruteRule.blockDurationMinutes * 60_000),
                createdBy: 'system:threat_detection',
              });
            }
          }
        }
      }
    }

    const stuffingRule = byKey.get('multi_account_one_ip');
    if (stuffingRule?.isEnabled) {
      const distinctEmails = await this.countDistinctTargetAccountsByIp(
        input.tenantId,
        input.clientIp,
        stuffingRule.windowMinutes,
      );
      if (distinctEmails >= stuffingRule.threshold) {
        triggered.push(
          await this.activityRepo.recordSecurityEvent({
            tenantId: input.tenantId,
            ruleKey: stuffingRule.ruleKey,
            classification: 'MULTI_ACCOUNT_PROBE',
            severity: stuffingRule.severity,
            userId: input.userId || null,
            sourceIp: input.clientIp,
            reason: `Single IP ${input.clientIp} failed login across ${distinctEmails} distinct accounts in ${stuffingRule.windowMinutes}m`,
            recommendedAction: 'Confirm IP is not a clinic NAT gateway before applying temporary CIDR/IP block.',
            metadata: { distinctEmails, windowMinutes: stuffingRule.windowMinutes },
          }),
        );
      }
    }
  }

  private async countRecentIpFailures(tenantId: string, ip: string, windowMin: number): Promise<number> {
    if (!this.dbService?.getPool?.()) {
      const since = Date.now() - windowMin * 60_000;
      const evts = await this.activityRepo.listLoginEvents(tenantId, { ipAddress: ip, status: 'failure', limit: 100 });
      return evts.items.filter((e) => Date.parse(e.createdAt) >= since).length;
    }
    const res = await this.dbService.transaction(async (client) => {
      await client.query("SET LOCAL app.bypass_rls = 'on';");
      return client.query<{ cnt: string }>(
        `SELECT COUNT(*)::text AS cnt FROM user_login_events
         WHERE tenant_id = $1 AND ip_address = $2::inet AND status = 'failure'
           AND created_at > NOW() - ($3::int * INTERVAL '1 minute')`,
        [tenantId, ip, windowMin],
      );
    });
    return Number(res.rows[0]?.cnt || 0);
  }

  private async countDistinctTargetAccountsByIp(tenantId: string, ip: string, windowMin: number): Promise<number> {
    if (!this.dbService?.getPool?.()) {
      const since = Date.now() - windowMin * 60_000;
      const evts = await this.activityRepo.listLoginEvents(tenantId, { ipAddress: ip, status: 'failure', limit: 100 });
      return new Set(evts.items.filter((e) => Date.parse(e.createdAt) >= since).map((e) => e.userId || e.metadata?.email)).size;
    }
    const res = await this.dbService.transaction(async (client) => {
      await client.query("SET LOCAL app.bypass_rls = 'on';");
      return client.query<{ cnt: string }>(
        `SELECT COUNT(DISTINCT COALESCE(user_id, metadata->>'email'))::text AS cnt
         FROM user_login_events
         WHERE tenant_id = $1 AND ip_address = $2::inet AND status = 'failure'
           AND created_at > NOW() - ($3::int * INTERVAL '1 minute')`,
        [tenantId, ip, windowMin],
      );
    });
    return Number(res.rows[0]?.cnt || 0);
  }

  private async countDistinctUserIps(tenantId: string, userId: string, windowMin: number): Promise<number> {
    if (!this.dbService?.getPool?.()) {
      const since = Date.now() - windowMin * 60_000;
      const evts = await this.activityRepo.listLoginEvents(tenantId, { userId, status: 'success', limit: 100 });
      return new Set(evts.items.filter((e) => Date.parse(e.createdAt) >= since).map((e) => e.ipAddress)).size;
    }
    const res = await this.dbService.transaction(async (client) => {
      await client.query("SET LOCAL app.bypass_rls = 'on';");
      return client.query<{ cnt: string }>(
        `SELECT COUNT(DISTINCT ip_address)::text AS cnt FROM user_login_events
         WHERE tenant_id = $1 AND user_id = $2 AND status = 'success'
           AND created_at > NOW() - ($3::int * INTERVAL '1 minute')`,
        [tenantId, userId, windowMin],
      );
    });
    return Number(res.rows[0]?.cnt || 0);
  }
}
