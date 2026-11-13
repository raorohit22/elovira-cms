/**
 * @fileoverview Clinic Consent & Core Governance Integration Unit Test
 * @module apps/clinic/modules/27-consent/consent.service.spec
 */

import { Test, TestingModule } from '@nestjs/testing';
import { ConsentService } from './consent.service';
import { ClinicMemoryStore } from '../../shared/clinic-memory.store';
import { GovernanceService } from '../../../../modules/governance/governance.service';

describe('Clinic ConsentService (Core Governance Integration)', () => {
  let service: ConsentService;
  let memoryStore: ClinicMemoryStore;
  let governance: GovernanceService;

  const tenantId = 'tenant_clinic_test';
  const patientId = 'pat_test_001';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ConsentService,
        ClinicMemoryStore,
        {
          provide: GovernanceService,
          useValue: {
            recordConsent: jest.fn().mockResolvedValue({
              id: 'gov_cns_12345',
              userId: patientId,
              purpose: 'TREATMENT_CONSENT',
              isGranted: true,
            }),
          },
        },
      ],
    }).compile();

    service = module.get<ConsentService>(ConsentService);
    memoryStore = module.get<ClinicMemoryStore>(ClinicMemoryStore);
    governance = module.get<GovernanceService>(GovernanceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should record clinical consent and synchronize with core GovernanceService', async () => {
    const consent = await service.recordConsent(tenantId, patientId, {
      consentType: 'TREATMENT_CONSENT',
      granted: true,
      notes: 'Patient consented to minor suture procedure under local anesthesia',
    });

    expect(consent).toBeDefined();
    expect(consent.consentType).toBe('TREATMENT_CONSENT');
    expect(consent.granted).toBe(true);

    expect(governance.recordConsent).toHaveBeenCalledWith(tenantId, {
      userId: patientId,
      purpose: 'TREATMENT_CONSENT',
      isGranted: true,
      ipAddress: '127.0.0.1',
    });

    const list = await service.listConsents(tenantId, patientId);
    expect(list.length).toBe(1);
    expect(list[0].consentType).toBe('TREATMENT_CONSENT');
  });
});
