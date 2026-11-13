/**
 * @fileoverview Healthcare Compliance Audit Trail Integration Test (HIPAA / 21 CFR Part 11)
 * @module apps/clinic/modules/07-encounters/encounters.audit.spec
 * @description
 * Verifies regulatory audit trail logging across clinical operations:
 * Encounter lifecycles, EHR chart views, prescription authoring, and lab certification.
 */

import { Test, TestingModule } from '@nestjs/testing';
import { AuditService } from '../../../../modules/audit/audit.service';
import { EncountersService } from './encounters.service';
import { EhrService } from '../08-ehr/ehr.service';
import { PrescriptionsService } from '../12-prescriptions/prescriptions.service';
import { LaboratoryService } from '../13-laboratory/laboratory.service';
import { PatientRegistrationService } from '../02-patient-registration/patient-registration.service';
import { NumberingService } from '../../../../modules/numbering/numbering.service';
import { ClinicMemoryStore } from '../../shared/clinic-memory.store';

describe('Clinic Regulatory Audit Integration (HIPAA Compliance)', () => {
  let auditService: AuditService;
  let encountersService: EncountersService;
  let ehrService: EhrService;
  let prescriptionsService: PrescriptionsService;
  let laboratoryService: LaboratoryService;
  let patientRegService: PatientRegistrationService;
  let memoryStore: ClinicMemoryStore;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClinicMemoryStore,
        AuditService,
        NumberingService,
        EncountersService,
        EhrService,
        PrescriptionsService,
        LaboratoryService,
        PatientRegistrationService,
      ],
    }).compile();

    auditService = module.get<AuditService>(AuditService);
    encountersService = module.get<EncountersService>(EncountersService);
    ehrService = module.get<EhrService>(EhrService);
    prescriptionsService = module.get<PrescriptionsService>(PrescriptionsService);
    laboratoryService = module.get<LaboratoryService>(LaboratoryService);
    patientRegService = module.get<PatientRegistrationService>(PatientRegistrationService);
    memoryStore = module.get<ClinicMemoryStore>(ClinicMemoryStore);
  });

  it('should log audit events for encounter lifecycle with delta diffing', async () => {
    const tenantId = 'tenant_audit_clinic_1';

    const enc = await encountersService.startEncounter(tenantId, {
      patientId: 'pat_001',
      practitionerId: 'dr_watson',
      chiefComplaint: 'Chest tightness on exertion',
    });

    await encountersService.finalizeEncounter(tenantId, enc.id);

    const logs = await auditService.listLogs(tenantId);
    expect(logs.length).toBeGreaterThanOrEqual(2);

    const finalizeLog = logs.find((l) => l.action === 'clinic.encounter.finalized');
    expect(finalizeLog).toBeDefined();
    expect(finalizeLog?.resource).toBe('encounter');
    expect(finalizeLog?.resourceId).toBe(enc.id);
    expect(finalizeLog?.diff?.status).toEqual({ old: 'IN_PROGRESS', new: 'FINALIZED' });

    const startLog = logs.find((l) => l.action === 'clinic.encounter.started');
    expect(startLog).toBeDefined();
    expect(startLog?.actorId).toBe('dr_watson');
  });

  it('should record HIPAA PHI access audit event when viewing patient longitudinal EHR', async () => {
    const tenantId = 'tenant_audit_clinic_2';

    const patient = await patientRegService.registerPatient(tenantId, {
      firstName: 'Emily',
      lastName: 'Rose',
      phone: '+18880001',
      dateOfBirth: '1988-08-08',
      gender: 'FEMALE',
    });

    const summary = await ehrService.getPatientEhrSummary(tenantId, patient.id);
    expect(summary.patient.id).toBe(patient.id);

    const logs = await auditService.listLogs(tenantId);
    const ehrLog = logs.find((l) => l.action === 'clinic.ehr.viewed');
    expect(ehrLog).toBeDefined();
    expect(ehrLog?.resource).toBe('patient_ehr');
    expect(ehrLog?.resourceId).toBe(patient.id);
    expect(ehrLog?.details?.mrn).toBe(patient.mrn);
  });

  it('should log prescription issuance and lab order result verification', async () => {
    const tenantId = 'tenant_audit_clinic_3';

    const rx = await prescriptionsService.createPrescription(tenantId, 'enc_101', {
      items: [
        {
          medicationId: 'med_lisinopril',
          medicationName: 'Lisinopril 10mg',
          dosage: '10mg',
          frequency: 'QD',
          durationDays: 30,
          quantity: 30,
        },
      ],
    });

    const lab = await laboratoryService.createLabOrder(tenantId, 'enc_101', {
      testId: 'test_lipid_panel',
    });

    await laboratoryService.enterLabResult(tenantId, lab.id, {
      resultValue: '195 mg/dL',
      resultNumeric: 195,
      resultInterpretation: 'NORMAL',
    });

    await laboratoryService.verifyLabResult(tenantId, lab.id, 'dr_house');

    const logs = await auditService.listLogs(tenantId);

    const rxLog = logs.find((l) => l.action === 'clinic.prescription.created');
    expect(rxLog).toBeDefined();
    expect(rxLog?.resourceId).toBe(rx.id);

    const labVerifyLog = logs.find((l) => l.action === 'clinic.lab_order.verified');
    expect(labVerifyLog).toBeDefined();
    expect(labVerifyLog?.actorId).toBe('dr_house');
    expect(labVerifyLog?.diff?.status).toEqual({ old: 'RESULT_ENTERED', new: 'VERIFIED' });
  });
});
