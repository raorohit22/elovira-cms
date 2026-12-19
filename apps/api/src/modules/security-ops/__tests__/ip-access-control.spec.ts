/**
 * @fileoverview Comprehensive Enterprise IP Access Control & Security Center Test Suite
 */

import { BadRequestException, INestApplication } from '@nestjs/common';
import { APP_GUARD, Reflector } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { RequestContext } from '../../../common/context/request-context';
import { RequestContextMiddleware } from '../../../common/context/request-context.middleware';
import { NetworkAccessGuard } from '../../../common/guards/network-access.guard';
import { RbacGuard } from '../../../common/guards/rbac.guard';
import { RedisService } from '../../../infrastructure/redis/redis.service';
import { AuditService } from '../../audit/audit.service';
import { SecurityCenterController } from '../controllers/security-center.controller';
import { SecurityActivityRepository } from '../repositories/security-activity.repository';
import { SecurityDirectoryRepository } from '../repositories/security-directory.repository';
import { SecurityIpPolicyRepository } from '../repositories/security-ip-policy.repository';
import { NetworkAccessService } from '../services/network-access.service';
import { SecurityCenterService } from '../services/security-center.service';
import { ThreatDetectionService } from '../services/threat-detection.service';

describe('Enterprise IP Access Control, Policies & Detection Suite', () => {
  jest.setTimeout(30000);
  let ipPolicyRepo: SecurityIpPolicyRepository;
  let activityRepo: SecurityActivityRepository;
  let directoryRepo: SecurityDirectoryRepository;
  let threatDetection: ThreatDetectionService;
  let networkAccess: NetworkAccessService;
  let securityCenter: SecurityCenterService;
  let redisService: RedisService;

  const tenantId = 'tenant_clinic_west';
  const adminId = 'usr_admin_1';
  const targetUserId = 'usr_doc_1';

  beforeEach(() => {
    const mockCfg = { get: jest.fn(() => undefined) } as unknown as ConfigService;
    redisService = new RedisService(mockCfg);
    (redisService as unknown as { useMemoryFallback: boolean }).useMemoryFallback = true;
    ipPolicyRepo = new SecurityIpPolicyRepository(undefined);
    activityRepo = new SecurityActivityRepository(undefined);
    directoryRepo = new SecurityDirectoryRepository(undefined);
    threatDetection = new ThreatDetectionService(activityRepo, ipPolicyRepo, undefined);
    networkAccess = new NetworkAccessService(ipPolicyRepo, activityRepo, threatDetection, undefined);
    securityCenter = new SecurityCenterService(
      ipPolicyRepo,
      activityRepo,
      directoryRepo,
      redisService,
      undefined,
      new AuditService(),
    );
  });

  it('blocks single IPv4, IPv6, and CIDR ranges and permits narrower explicit allow exceptions', async () => {
    await securityCenter.createIpRule(
      tenantId,
      adminId,
      { ipAddress: '198.51.100.0/24', action: 'block', reason: 'Suspicious subnet probe' },
      '10.10.0.5',
    );
    await securityCenter.createIpRule(
      tenantId,
      adminId,
      { ipAddress: '2001:db8:bad::/48', action: 'block', reason: 'IPv6 scanner block' },
      '10.10.0.5',
    );

    const blockedV4 = await networkAccess.evaluateAccess({ tenantId, clientIp: '198.51.100.42' });
    expect(blockedV4.allowed).toBe(false);
    expect(blockedV4.code).toBe('IP_BLOCKED');

    const blockedV6 = await networkAccess.evaluateAccess({ tenantId, clientIp: '2001:db8:bad:1::99' });
    expect(blockedV6.allowed).toBe(false);

    // Register narrower /32 allow exception inside blocked /24 (Scenario: clinic gateway exception)
    await securityCenter.createIpRule(
      tenantId,
      adminId,
      { ipAddress: '198.51.100.10/32', action: 'allow', reason: 'Approved clinician bastion' },
      '10.10.0.5',
    );
    const allowedException = await networkAccess.evaluateAccess({ tenantId, clientIp: '198.51.100.10' });
    expect(allowedException.allowed).toBe(true);
  });

  it('automatically expires temporary IP blocks after TTL and records unblock audit metadata', async () => {
    const expiredIso = new Date(Date.now() - 5000).toISOString();
    await securityCenter.createIpRule(
      tenantId,
      adminId,
      {
        ipAddress: '203.0.113.88',
        action: 'block',
        durationPreset: 'custom',
        expiresAt: expiredIso,
        reason: '24h temporary lock test',
      },
      '10.10.0.5',
    );

    const afterExpiry = await networkAccess.evaluateAccess({ tenantId, clientIp: '203.0.113.88' });
    expect(afterExpiry.allowed).toBe(true);

    const active = await securityCenter.createIpRule(
      tenantId,
      adminId,
      { ipAddress: '203.0.113.89', action: 'block', durationPreset: '24h', reason: 'Active block' },
      '10.10.0.5',
    );
    expect((await networkAccess.evaluateAccess({ tenantId, clientIp: '203.0.113.89' })).allowed).toBe(false);

    const unblocked = await securityCenter.unblockIpRule(tenantId, adminId, active.id, {
      reason: 'Confirmed clinic branch NAT',
    });
    expect(unblocked.status).toBe('unblocked');
    expect(unblocked.unblockedBy).toBe(adminId);
    expect((await networkAccess.evaluateAccess({ tenantId, clientIp: '203.0.113.89' })).allowed).toBe(true);
  });

  it('prevents administrator self-lockout and requires shared-network confirmation when multiple clinic staff share IP', async () => {
    // 1. Admin lockout prevention when blocking own active workstation IP
    await expect(
      securityCenter.createIpRule(
        tenantId,
        adminId,
        { ipAddress: '10.20.30.40', action: 'block', reason: 'Self block mistake' },
        '10.20.30.40',
      ),
    ).rejects.toThrow(BadRequestException);

    // 2. Allowlist-only mode lockout prevention without caller allow rule
    await expect(
      securityCenter.updateGlobalSettings(tenantId, adminId, { enforceAllowlist: true }, '10.20.30.40'),
    ).rejects.toThrow(BadRequestException);

    // 3. Shared Clinic Network confirmation prompt when multiple users share IP
    jest.spyOn(ipPolicyRepo, 'previewCidrImpact').mockResolvedValueOnce({
      cidr: '198.51.100.77/32',
      affectedUsersCount: 6,
      affectedUsersSample: [
        { id: 'u1', fullName: 'Dr. Smith', email: 'dr.smith@elovira.dev' },
        { id: 'u2', fullName: 'Nurse Sarah', email: 'nurse.sarah@elovira.dev' },
      ],
      sharedNetworkWarning: true,
      wouldAffectCallerIp: false,
      callerIp: '10.20.30.40',
      hasActiveEmergencyAllowRule: false,
    });
    await expect(
      securityCenter.createIpRule(
        tenantId,
        adminId,
        { ipAddress: '198.51.100.77', action: 'block', reason: 'Shared clinic NAT warning test' },
        '10.20.30.40',
      ),
    ).rejects.toThrow(BadRequestException);

    // Succeeds once explicitly confirmed
    const confirmedRule = await securityCenter.createIpRule(
      tenantId,
      adminId,
      {
        ipAddress: '198.51.100.77',
        action: 'block',
        reason: 'Shared clinic NAT acknowledged',
        confirmSharedNetworkBlock: true,
      },
      '10.20.30.40',
    );
    expect(confirmedRule.status).toBe('active');
  });

  it('enforces conditional trusted-network policies and suspicious detection without unsafe auto-blocking', async () => {
    const trusted = await securityCenter.createIpRule(
      tenantId,
      adminId,
      {
        ipAddress: '10.50.0.0/16',
        action: 'allow',
        ruleMode: 'trusted_network',
        networkName: 'Main Clinic LAN',
        reason: 'Approved office subnet',
      },
      '10.50.1.2',
    );

    await securityCenter.createPolicy(tenantId, adminId, {
      name: 'Doctors Trusted Clinic Network Only',
      effect: 'allow',
      priority: 10,
      roles: ['role_doctor'],
      trustedNetworkIds: [trusted.id],
    });

    const insideLan = await networkAccess.evaluateAccess({
      tenantId,
      clientIp: '10.50.2.15',
      userId: targetUserId,
      roles: ['role_doctor'],
    });
    expect(insideLan.allowed).toBe(true);

    const outsideLan = await networkAccess.evaluateAccess({
      tenantId,
      clientIp: '198.51.100.99',
      userId: targetUserId,
      roles: ['role_doctor'],
    });
    expect(outsideLan.allowed).toBe(false);
    expect(outsideLan.code).toBe('POLICY_DENIED');

    // Detection rule generates High severity event on 5 rapid failures, without blocking shared IP by default
    for (let i = 0; i < 5; i += 1) {
      await networkAccess.recordAuthActivity({
        tenantId,
        userId: targetUserId,
        email: 'dr.smith@elovira.dev',
        clientIp: '203.0.113.199',
        eventType: 'login_failed',
        status: 'failure',
        failureReason: 'INVALID_PASSWORD',
      });
    }
    const events = await securityCenter.listEvents(tenantId, { severity: 'high' });
    expect(events.some((e) => e.classification === 'BRUTE_FORCE_IP')).toBe(true);
    expect((await networkAccess.evaluateAccess({ tenantId, clientIp: '203.0.113.199' })).allowed).toBe(true);
  });

  describe('HTTP Controller, Guard Pipeline & Anti-Spoofing Integration', () => {
    let app: INestApplication;
    let activeUser: { id: string; email: string; tenantId: string; roles: string[]; permissions: string[]; isSuperAdmin: boolean };

    beforeEach(async () => {
      activeUser = {
        id: adminId,
        email: 'orgadmin@elovira.dev',
        tenantId,
        roles: ['role_org_admin'],
        permissions: ['security:*'],
        isSuperAdmin: false,
      };

      const modRef = await Test.createTestingModule({
        imports: [ConfigModule.forRoot({ isGlobal: true })],
        controllers: [SecurityCenterController],
        providers: [
          { provide: SecurityIpPolicyRepository, useValue: ipPolicyRepo },
          { provide: SecurityActivityRepository, useValue: activityRepo },
          { provide: SecurityDirectoryRepository, useValue: directoryRepo },
          { provide: ThreatDetectionService, useValue: threatDetection },
          { provide: NetworkAccessService, useValue: networkAccess },
          { provide: SecurityCenterService, useValue: securityCenter },
          {
            provide: APP_GUARD,
            useFactory: (reflector: Reflector) => new NetworkAccessGuard(reflector, networkAccess),
            inject: [Reflector],
          },
          { provide: APP_GUARD, useClass: RbacGuard },
        ],
      }).compile();

      app = modRef.createNestApplication();
      const ctxMiddleware = new RequestContextMiddleware({
        get: () => 'false',
      } as unknown as ConfigService);
      app.use((req: any, res: any, next: () => void) => {
        ctxMiddleware.use(req, res, () => {
          req.user = activeUser;
          RequestContext.setUser(activeUser as any);
          next();
        });
      });
      await app.init();
    });

    afterEach(async () => {
      await app.close();
    });

    it('ignores spoofed X-Forwarded-For when TRUST_PROXY=false and enforces RBAC on /security/*', async () => {
      // Unauthorized Doctor role denied 403
      activeUser = {
        id: targetUserId,
        email: 'dr.smith@elovira.dev',
        tenantId,
        roles: ['role_doctor'],
        permissions: ['clinic:patients:*'],
        isSuperAdmin: false,
      };
      await request(app.getHttpServer()).get('/security/dashboard').expect(403);

      // Org Admin with security:* succeeds and spoofed header does not fool IP block check
      activeUser = {
        id: adminId,
        email: 'orgadmin@elovira.dev',
        tenantId,
        roles: ['role_org_admin'],
        permissions: ['security:*'],
        isSuperAdmin: false,
      };
      const blockRes = await request(app.getHttpServer())
        .post('/security/ip-rules')
        .set('x-forwarded-for', '1.2.3.4')
        .send({ ipAddress: '198.51.100.120', action: 'block', reason: 'HTTP E2E block' })
        .expect(201);
      expect(blockRes.body.cidr).toBe('198.51.100.120/32');

      // Audit export returns sanitized CSV for authorized reader
      const csvRes = await request(app.getHttpServer()).get('/security/audit/export').expect(200);
      expect(csvRes.headers['content-type']).toContain('text/csv');
      expect(csvRes.text).toContain('security:ip_blocked');

      // Account suspension & session revocation endpoint enforces RBAC & writes restriction ledger
      await request(app.getHttpServer())
        .post(`/security/users/${targetUserId}/suspend`)
        .send({ reason: 'Compromised credentials check' })
        .expect(200);

      // Blocked caller IP immediately rejected with 403 when NetworkAccessGuard runs on spoofed proxy peer
      await securityCenter.createIpRule(
        tenantId,
        adminId,
        { ipAddress: '127.0.0.1', action: 'block', reason: 'Caller loopback block test' },
        '10.99.99.99',
      );
      await request(app.getHttpServer())
        .get('/security/dashboard')
        .set('x-forwarded-for', '10.0.0.5')
        .expect(403);
    });
  });

  it('attributes IP/CIDR rules to matching users from login events so administrators can identify rule owners', async () => {
    await activityRepo.recordLoginEvent({
      tenantId,
      userId: targetUserId,
      userFullName: 'Dr. Marcus Smith',
      userEmail: 'dr.smith@elovira.dev',
      ipAddress: '203.0.113.45',
      ipVersion: 4,
      eventType: 'login_success',
      status: 'success',
      isSuspicious: false,
      riskScore: 0,
      metadata: {},
    });
    await securityCenter.createIpRule(
      tenantId,
      adminId,
      { ipAddress: '203.0.113.0/24', action: 'block', reason: 'Identify matching clinicians on subnet' },
      '10.10.0.5',
    );

    const rules = await securityCenter.listIpRules(tenantId, true);
    const created = rules.find((r) => r.cidr === '203.0.113.0/24');
    expect(created).toBeDefined();
    expect(created?.associatedUsersCount).toBe(1);
    expect(created?.associatedUsers?.[0]).toMatchObject({
      id: targetUserId,
      email: 'dr.smith@elovira.dev',
      fullName: 'Dr. Marcus Smith',
    });
  });
});
