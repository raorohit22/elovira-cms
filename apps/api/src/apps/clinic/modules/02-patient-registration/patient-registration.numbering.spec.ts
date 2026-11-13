/**
 * @fileoverview Numbering Integration Unit & Contract Test
 * @module apps/clinic/modules/02-patient-registration/patient-registration.numbering.spec
 * @description
 * Verifies enterprise sequential numbering across Clinic domain entities:
 * MRN, Appointments, Encounters, Prescriptions, Lab Orders, Invoices, and Payments.
 */

import { Test, TestingModule } from '@nestjs/testing';
import { NumberingService } from '../../../../modules/numbering/numbering.service';
import { PatientRegistrationService } from './patient-registration.service';
import { AppointmentsService } from '../04-appointments/appointments.service';
import { EncountersService } from '../07-encounters/encounters.service';
import { PrescriptionsService } from '../12-prescriptions/prescriptions.service';
import { LaboratoryService } from '../13-laboratory/laboratory.service';
import { BillingService } from '../16-billing/billing.service';
import { ClinicMemoryStore } from '../../shared/clinic-memory.store';

describe('Clinic Core Numbering Integration', () => {
  let numberingService: NumberingService;
  let patientRegService: PatientRegistrationService;
  let appointmentsService: AppointmentsService;
  let encountersService: EncountersService;
  let prescriptionsService: PrescriptionsService;
  let laboratoryService: LaboratoryService;
  let billingService: BillingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClinicMemoryStore,
        NumberingService,
        PatientRegistrationService,
        AppointmentsService,
        EncountersService,
        PrescriptionsService,
        LaboratoryService,
        BillingService,
      ],
    }).compile();

    numberingService = module.get<NumberingService>(NumberingService);
    patientRegService = module.get<PatientRegistrationService>(PatientRegistrationService);
    appointmentsService = module.get<AppointmentsService>(AppointmentsService);
    encountersService = module.get<EncountersService>(EncountersService);
    prescriptionsService = module.get<PrescriptionsService>(PrescriptionsService);
    laboratoryService = module.get<LaboratoryService>(LaboratoryService);
    billingService = module.get<BillingService>(BillingService);
  });

  it('should generate atomic sequential MRNs for registered patients', async () => {
    const tenantId = 'tenant_clinic_num_1';
    const currentYear = new Date().getUTCFullYear();

    const p1 = await patientRegService.registerPatient(tenantId, {
      firstName: 'Alice',
      lastName: 'Smith',
      phone: '+15550001',
      dateOfBirth: '1990-01-01',
      gender: 'FEMALE',
    });

    const p2 = await patientRegService.registerPatient(tenantId, {
      firstName: 'Bob',
      lastName: 'Jones',
      phone: '+15550002',
      dateOfBirth: '1985-05-15',
      gender: 'MALE',
    });

    expect(p1.mrn).toBe(`MRN-${currentYear}-00001`);
    expect(p2.mrn).toBe(`MRN-${currentYear}-00002`);
  });

  it('should generate sequential appointment, encounter, prescription, lab, and invoice numbers', async () => {
    const tenantId = 'tenant_clinic_num_2';
    const currentYear = new Date().getUTCFullYear();

    const appt = await appointmentsService.createAppointment(tenantId, {
      patientId: 'pat_001',
      practitionerId: 'prac_001',
      startTime: '2026-10-20T10:00:00Z',
    });
    expect(appt.appointmentNumber).toBe(`APT-${currentYear}-00001`);

    const enc = await encountersService.startEncounter(tenantId, {
      patientId: 'pat_001',
      practitionerId: 'prac_001',
      chiefComplaint: 'Routine wellness check',
    });
    expect(enc.encounterNumber).toBe(`ENC-${currentYear}-00001`);

    const rx = await prescriptionsService.createPrescription(tenantId, enc.id, {
      items: [
        {
          medicationId: 'med_amox',
          medicationName: 'Amoxicillin 500mg',
          dosage: '500mg',
          frequency: 'TID',
          durationDays: 7,
          quantity: 21,
        },
      ],
    });
    expect(rx.prescriptionNumber).toBe(`RX-${currentYear}-00001`);

    const lab = await laboratoryService.createLabOrder(tenantId, enc.id, {
      testId: 'test_cbc',
    });
    expect(lab.orderNumber).toBe(`LAB-${currentYear}-00001`);

    const inv = await billingService.createInvoice(tenantId, {
      patientId: 'pat_001',
      encounterId: enc.id,
      items: [
        {
          itemType: 'CONSULTATION',
          itemCode: 'OPD_GEN',
          description: 'General OPD Consultation',
          quantity: 1,
          unitPrice: 50,
        },
      ],
    });
    expect(inv.invoiceNumber).toBe(`INV-${currentYear}-00001`);

    const payment = await billingService.recordPayment(tenantId, inv.id, {
      amount: 50,
      paymentMethod: 'CASH',
    });
    expect(payment.paymentNumber).toBe(`PAY-${currentYear}-00001`);
    expect(payment.receiptNumber).toBe(`REC-PAY-${currentYear}-00001`);
  });

  it('should maintain strict multi-tenant isolation across numbering series', async () => {
    const currentYear = new Date().getUTCFullYear();

    const pTenantA = await patientRegService.registerPatient('tenant_alpha', {
      firstName: 'Alpha',
      lastName: 'Patient',
      phone: '+10000001',
      dateOfBirth: '1992-02-02',
      gender: 'OTHER',
    });

    const pTenantB = await patientRegService.registerPatient('tenant_beta', {
      firstName: 'Beta',
      lastName: 'Patient',
      phone: '+20000001',
      dateOfBirth: '1993-03-03',
      gender: 'OTHER',
    });

    expect(pTenantA.mrn).toBe(`MRN-${currentYear}-00001`);
    expect(pTenantB.mrn).toBe(`MRN-${currentYear}-00001`);
  });
});
