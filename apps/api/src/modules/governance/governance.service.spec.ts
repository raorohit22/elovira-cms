/**
 * @fileoverview Governance Service Unit Tests
 */

import { GovernanceService } from './governance.service';

describe('GovernanceService (Module 27)', () => {
  let service: GovernanceService;
  const tenantA = 'tenant_gov_a';

  beforeEach(() => {
    service = new GovernanceService();
  });

  it('should record consent and manage SAR status progression', async () => {
    const consent = await service.recordConsent(tenantA, {
      userId: 'usr_sarah',
      purpose: 'analytics_tracking',
      isGranted: true,
      ipAddress: '10.0.0.1',
    });
    expect(consent.isGranted).toBe(true);

    const sar = await service.createSubjectAccessRequest(tenantA, {
      userId: 'usr_sarah',
      requestType: 'export_data',
      notes: 'Customer requested full data archive',
    });
    expect(sar.status).toBe('pending');

    const updated = await service.updateSarStatus(tenantA, sar.id, 'completed');
    expect(updated.status).toBe('completed');
    expect(updated.completedAt).toBeDefined();
  });

  it('should mask PII fields with specialized redaction patterns', () => {
    const record = {
      name: 'John Doe',
      email: 'john.doe@example.com',
      phone: '1234567890',
      ssn: '123-45-6789',
    };

    const masked = service.anonymizeRecord(record, {
      email: 'email',
      phone: 'phone',
      ssn: 'full',
    });

    expect(masked.email).toBe('j***e@example.com');
    expect(masked.phone).toBe('***-***-7890');
    expect(masked.ssn).toBe('***REDACTED***');
    expect(masked.name).toBe('John Doe'); // untouched
  });
});
