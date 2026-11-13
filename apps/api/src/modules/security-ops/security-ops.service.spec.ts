/**
 * @fileoverview Security Ops Service Unit Tests
 */

import { SecurityOpsService } from './security-ops.service';

describe('SecurityOpsService (Module 37)', () => {
  let service: SecurityOpsService;
  const tenantA = 'tenant_sec_a';

  beforeEach(() => {
    service = new SecurityOpsService();
  });

  it('should manage IP block rules and evaluate client IP block status', async () => {
    await service.addIpRule(tenantA, {
      ipAddress: '203.0.113.50',
      action: 'block',
      reason: 'DDoS probe detected',
    });

    const isBlocked = await service.isIpBlocked(tenantA, '203.0.113.50');
    expect(isBlocked).toBe(true);

    const isSafe = await service.isIpBlocked(tenantA, '192.168.1.1');
    expect(isSafe).toBe(false);
  });

  it('should record security alerts and track incident resolution', async () => {
    const alert = await service.recordSecurityAlert(tenantA, {
      threatLevel: 'critical',
      eventType: 'TOKEN_TAMPERING',
      description: 'Signature invalid on forged bearer token',
      sourceIp: '198.51.100.4',
    });

    expect(alert.id).toBeDefined();
    expect(alert.threatLevel).toBe('critical');
    expect(alert.isResolved).toBe(false);

    const resolved = await service.resolveAlert(tenantA, alert.id);
    expect(resolved.isResolved).toBe(true);
    expect(resolved.resolvedAt).toBeDefined();
  });
});
