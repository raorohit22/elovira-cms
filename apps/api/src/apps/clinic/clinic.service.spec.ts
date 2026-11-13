import { ClinicMemoryStore } from './shared/clinic-memory.store';
import { Test, TestingModule } from '@nestjs/testing';
import { ClinicService } from './clinic.service';
import { ClinicRepository } from './repositories/clinic.repository';
import { DashboardService } from './modules/01-dashboard/dashboard.service';
import { PatientRegistrationService } from './modules/02-patient-registration/patient-registration.service';
import { PatientDirectoryService } from './modules/03-patient-directory/patient-directory.service';
import { AppointmentsService } from './modules/04-appointments/appointments.service';
import { QueueService } from './modules/05-queue/queue.service';
import { PractitionersService } from './modules/06-practitioners/practitioners.service';
import { EncountersService } from './modules/07-encounters/encounters.service';
import { EhrService } from './modules/08-ehr/ehr.service';
import { VitalsService } from './modules/09-vitals/vitals.service';
import { MedicalHistoryService } from './modules/10-medical-history/medical-history.service';
import { DiagnosesService } from './modules/11-diagnoses/diagnoses.service';
import { PrescriptionsService } from './modules/12-prescriptions/prescriptions.service';
import { LaboratoryService } from './modules/13-laboratory/laboratory.service';
import { PharmacyService } from './modules/14-pharmacy/pharmacy.service';
import { ProceduresService } from './modules/15-procedures/procedures.service';
import { BillingService } from './modules/16-billing/billing.service';
import { TariffsService } from './modules/17-tariffs/tariffs.service';
import { TeleconsultationService } from './modules/18-teleconsultation/teleconsultation.service';
import { PortalService } from './modules/19-portal/portal.service';
import { NotificationsService } from './modules/20-notifications/notifications.service';
import { DocumentsService } from './modules/21-documents/documents.service';
import { ClinicalFormsService } from './modules/22-clinical-forms/clinical-forms.service';
import { FollowUpService } from './modules/23-follow-up/follow-up.service';
import { StaffService } from './modules/24-staff/staff.service';
import { BranchesService } from './modules/25-branches/branches.service';
import { ReportsService } from './modules/26-reports/reports.service';
import { ConsentService } from './modules/27-consent/consent.service';
import { TerminologyService } from './modules/28-terminology/terminology.service';
import { ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';

const featureServices = [
  DashboardService,
  PatientRegistrationService,
  PatientDirectoryService,
  AppointmentsService,
  QueueService,
  PractitionersService,
  EncountersService,
  EhrService,
  VitalsService,
  MedicalHistoryService,
  DiagnosesService,
  PrescriptionsService,
  LaboratoryService,
  PharmacyService,
  ProceduresService,
  BillingService,
  TariffsService,
  TeleconsultationService,
  PortalService,
  NotificationsService,
  DocumentsService,
  ClinicalFormsService,
  FollowUpService,
  StaffService,
  BranchesService,
  ReportsService,
  ConsentService,
  TerminologyService,
];

describe('ClinicService (Clinic Management System)', () => {
  let service: ClinicService;
  const tenantId = 'tenant_clinic_test';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClinicMemoryStore,
        ClinicService,
        ...featureServices,
        { provide: ClinicRepository, useValue: undefined },
      ],
    }).compile();

    service = module.get<ClinicService>(ClinicService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('1. Patient Registration & Duplicate Detection', () => {
    it('should register patient, assign MRN, and persist demographics', async () => {
      const patient = await service.registerPatient(tenantId, {
        firstName: 'Sarah',
        lastName: 'Connor',
        dateOfBirth: '1984-02-28',
        gender: 'FEMALE',
        phone: '+1-555-0144',
        bloodGroup: 'A+',
        emergencyContactName: 'John Connor',
        emergencyContactPhone: '+1-555-0145',
      });

      expect(patient.id).toBeDefined();
      expect(patient.mrn).toMatch(/^MRN-\d{4}-[A-F0-9]{6}$/);
      expect(patient.firstName).toBe('Sarah');

      // Fetch by ID and MRN
      const byId = await service.getPatient(tenantId, patient.id);
      expect(byId.mrn).toBe(patient.mrn);

      const byMrn = await service.getPatient(tenantId, patient.mrn);
      expect(byMrn.id).toBe(patient.id);
    });

    it('should prevent duplicate patient registration with same phone and name', async () => {
      await service.registerPatient(tenantId, {
        firstName: 'Kyle',
        lastName: 'Reese',
        dateOfBirth: '1985-05-10',
        gender: 'MALE',
        phone: '+1-555-0199',
      });

      await expect(
        service.registerPatient(tenantId, {
          firstName: 'kyle',
          lastName: 'reese',
          dateOfBirth: '1985-05-10',
          gender: 'MALE',
          phone: '+1-555-0199',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('2. Doctor Scheduling & Collision Prevention', () => {
    it('should register practitioner and schedule appointments', async () => {
      const doc = await service.registerPractitioner(tenantId, {
        licenseNumber: 'MD-98765',
        firstName: 'Gregory',
        lastName: 'House',
        specialty: 'Diagnostics',
        consultationFee: 150.0,
      });
      expect(doc.id).toBeDefined();

      const patient = await service.registerPatient(tenantId, {
        firstName: 'James',
        lastName: 'Wilson',
        dateOfBirth: '1970-01-01',
        gender: 'MALE',
        phone: '+1-555-0211',
      });

      const appt = await service.createAppointment(tenantId, {
        patientId: patient.id,
        practitionerId: doc.id,
        startTime: '2026-10-25T10:00:00Z',
        durationMinutes: 30,
        reason: 'Unexplained symptoms',
      });

      expect(appt.appointmentNumber).toBeDefined();
      expect(appt.status).toBe('SCHEDULED');

      // Reject collision on same doctor at overlapping slot
      await expect(
        service.createAppointment(tenantId, {
          patientId: patient.id,
          practitionerId: doc.id,
          startTime: '2026-10-25T10:15:00Z',
          durationMinutes: 30,
          reason: 'Double booking attempt',
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('should cancel appointment with cancellation reason', async () => {
      const doc = await service.registerPractitioner(tenantId, {
        licenseNumber: 'MD-11223',
        firstName: 'Allison',
        lastName: 'Cameron',
        specialty: 'Immunology',
      });
      const pat = await service.registerPatient(tenantId, {
        firstName: 'Robert',
        lastName: 'Chase',
        dateOfBirth: '1980-03-12',
        gender: 'MALE',
        phone: '+1-555-0322',
      });
      const appt = await service.createAppointment(tenantId, {
        patientId: pat.id,
        practitionerId: doc.id,
        startTime: '2026-10-26T14:00:00Z',
        durationMinutes: 15,
      });

      const res = await service.cancelAppointment(tenantId, appt.id, 'Patient requested reschedule');
      expect(res).toBe(true);

      const list = await service.listAppointments(tenantId, { patientId: pat.id });
      const cancelled = list.find((a) => a.id === appt.id);
      expect(cancelled?.status).toBe('CANCELLED');
      expect(cancelled?.cancellationReason).toBe('Patient requested reschedule');
    });
  });

  describe('3. Queue Check-In & Token Generation', () => {
    it('should check in patient and issue sequential tokens', async () => {
      const doc = await service.registerPractitioner(tenantId, {
        licenseNumber: 'MD-55443',
        firstName: 'Eric',
        lastName: 'Foreman',
        specialty: 'Neurology',
      });
      const pat1 = await service.registerPatient(tenantId, {
        firstName: 'Patient',
        lastName: 'One',
        dateOfBirth: '1990-01-01',
        gender: 'MALE',
        phone: '+1-555-0901',
      });
      const pat2 = await service.registerPatient(tenantId, {
        firstName: 'Patient',
        lastName: 'Two',
        dateOfBirth: '1992-02-02',
        gender: 'FEMALE',
        phone: '+1-555-0902',
      });

      const token1 = await service.checkInToQueue(tenantId, {
        patientId: pat1.id,
        practitionerId: doc.id,
        priority: 'NORMAL',
      });
      expect(token1.tokenNumber).toBe('A-001');
      expect(token1.status).toBe('WAITING');

      const token2 = await service.checkInToQueue(tenantId, {
        patientId: pat2.id,
        practitionerId: doc.id,
        priority: 'URGENT',
      });
      expect(token2.tokenNumber).toBe('A-002');

      // Call patient
      await service.callNextPatient(tenantId, token1.id);
      const queue = await service.listQueue(tenantId, doc.id);
      const called = queue.find((q) => q.id === token1.id);
      expect(called?.status).toBe('CALLED');
    });
  });

  describe('4. Clinical Encounters, Vitals & BMI Calculation', () => {
    it('should conduct encounter, record vitals with accurate BMI, and finalize', async () => {
      const doc = await service.registerPractitioner(tenantId, {
        licenseNumber: 'MD-33221',
        firstName: 'Lisa',
        lastName: 'Cuddy',
        specialty: 'Endocrinology',
      });
      const pat = await service.registerPatient(tenantId, {
        firstName: 'John',
        lastName: 'Smith',
        dateOfBirth: '1980-05-15',
        gender: 'MALE',
        phone: '+1-555-0888',
      });

      const encounter = await service.startEncounter(tenantId, {
        patientId: pat.id,
        practitionerId: doc.id,
        chiefComplaint: 'Routine wellness checkup and mild hypertension',
      });
      expect(encounter.status).toBe('IN_PROGRESS');

      // Record Vitals: Height = 180cm, Weight = 81kg -> BMI = 81 / (1.8^2) = 25.00
      const vitals = await service.recordVitals(
        tenantId,
        pat.id,
        {
          bpSystolic: 125,
          bpDiastolic: 82,
          pulseRate: 72,
          temperatureCelsius: 36.8,
          respiratoryRate: 16,
          spo2Percent: 99.0,
          heightCm: 180.0,
          weightKg: 81.0,
        },
        encounter.id,
      );

      expect(vitals.bmi).toBe(25.0);

      // Add ICD-10 diagnosis
      const dx = await service.addDiagnosis(tenantId, encounter.id, {
        icd10Code: 'I10',
        diagnosisName: 'Essential (primary) hypertension',
        ranking: 'PRIMARY',
        certainty: 'CONFIRMED',
      });
      expect(dx.icd10Code).toBe('I10');

      // Prescribe medication
      const rx = await service.createPrescription(tenantId, encounter.id, {
        items: [
          {
            medicationId: 'med_lisinopril',
            medicationName: 'Lisinopril 10mg',
            dosage: '10',
            doseUnit: 'mg',
            route: 'ORAL',
            frequency: 'Once Daily',
            durationDays: 30,
            quantity: 30,
            instructions: 'Take in the morning',
          },
        ],
      });
      expect(rx.prescriptionNumber).toBeDefined();

      // Finalize and lock encounter
      await service.finalizeEncounter(tenantId, encounter.id);
      const finalized = await service.getEncounter(tenantId, encounter.id);
      expect(finalized.status).toBe('FINALIZED');

      // Cannot add diagnosis to locked encounter
      await expect(
        service.addDiagnosis(tenantId, encounter.id, {
          icd10Code: 'E11.9',
          diagnosisName: 'Type 2 diabetes',
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject vitals where systolic <= diastolic', async () => {
      const pat = await service.registerPatient(tenantId, {
        firstName: 'Jane',
        lastName: 'Doe',
        dateOfBirth: '1995-10-10',
        gender: 'FEMALE',
        phone: '+1-555-0999',
      });

      await expect(
        service.recordVitals(tenantId, pat.id, {
          bpSystolic: 70,
          bpDiastolic: 90,
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('5. Laboratory Orders & Verification Lifecycle', () => {
    it('should order lab test, record result, and verify', async () => {
      const doc = await service.registerPractitioner(tenantId, {
        licenseNumber: 'MD-77889',
        firstName: 'Chris',
        lastName: 'Taub',
        specialty: 'Internal Medicine',
      });
      const pat = await service.registerPatient(tenantId, {
        firstName: 'Arthur',
        lastName: 'Dent',
        dateOfBirth: '1979-04-12',
        gender: 'MALE',
        phone: '+1-555-0422',
      });
      const enc = await service.startEncounter(tenantId, {
        patientId: pat.id,
        practitionerId: doc.id,
        chiefComplaint: 'Fatigue and pallor',
      });

      const order = await service.createLabOrder(tenantId, enc.id, {
        testId: 'test_cbc',
        notes: 'Check for iron deficiency anemia',
      });
      expect(order.status).toBe('ORDERED');

      // Enter result
      await service.enterLabResult(tenantId, order.id, {
        resultValue: '11.2',
        resultNumeric: 11.2,
        resultInterpretation: 'ABNORMAL',
        resultNotes: 'Hemoglobin slightly below reference range (13.5-17.5 g/dL)',
      });

      // Verify result
      await service.verifyLabResult(tenantId, order.id, 'Dr. Robert Head of Lab');
      const orders = await service.listLabOrders(tenantId, pat.id);
      const verified = orders.find((o) => o.id === order.id);
      expect(verified?.status).toBe('VERIFIED');
      expect(verified?.verifiedBy).toBe('Dr. Robert Head of Lab');
    });
  });

  describe('6. Invoicing & Payment Balance Calculation', () => {
    it('should calculate invoice line totals, process payment, and update balance', async () => {
      const pat = await service.registerPatient(tenantId, {
        firstName: 'Bruce',
        lastName: 'Wayne',
        dateOfBirth: '1978-02-19',
        gender: 'MALE',
        phone: '+1-555-0001',
      });

      const invoice = await service.createInvoice(tenantId, {
        patientId: pat.id,
        items: [
          {
            itemType: 'CONSULTATION',
            itemCode: 'CONS-SPEC',
            description: 'Specialist Consultation',
            quantity: 1,
            unitPrice: 120.0,
          },
          {
            itemType: 'LABORATORY',
            itemCode: 'LAB-LIPID',
            description: 'Lipid Panel',
            quantity: 1,
            unitPrice: 50.0,
          },
        ],
        discountAmount: 20.0,
        taxAmount: 15.0,
      });

      // Subtotal = 170. Total = 170 - 20 + 15 = 165
      expect(invoice.subtotal).toBe(170.0);
      expect(invoice.totalAmount).toBe(165.0);
      expect(invoice.balanceAmount).toBe(165.0);
      expect(invoice.status).toBe('UNPAID');

      // Partial payment
      await service.recordPayment(tenantId, invoice.id, {
        paymentMethod: 'CREDIT_CARD',
        amount: 100.0,
        transactionReference: 'AUTH-887162',
      });

      const invoicesAfterPart = await service.listInvoices(tenantId, pat.id);
      const part = invoicesAfterPart.find((i) => i.id === invoice.id);
      expect(part?.paidAmount).toBe(100.0);
      expect(part?.balanceAmount).toBe(65.0);
      expect(part?.status).toBe('PARTIALLY_PAID');

      // Complete payment
      await service.recordPayment(tenantId, invoice.id, {
        paymentMethod: 'CASH',
        amount: 65.0,
      });

      const invoicesAfterFull = await service.listInvoices(tenantId, pat.id);
      const full = invoicesAfterFull.find((i) => i.id === invoice.id);
      expect(full?.paidAmount).toBe(165.0);
      expect(full?.balanceAmount).toBe(0.0);
      expect(full?.status).toBe('PAID');
    });
  });

  describe('7. Longitudinal EHR Summary & Clinic Dashboard', () => {
    it('should aggregate unified longitudinal EHR summary for patient', async () => {
      const doc = await service.registerPractitioner(tenantId, {
        licenseNumber: 'MD-88990',
        firstName: 'Lawrence',
        lastName: 'Kutner',
        specialty: 'Sports Medicine',
      });
      const pat = await service.registerPatient(tenantId, {
        firstName: 'Clark',
        lastName: 'Kent',
        dateOfBirth: '1982-06-18',
        gender: 'MALE',
        phone: '+1-555-0990',
      });

      const enc = await service.startEncounter(tenantId, {
        patientId: pat.id,
        practitionerId: doc.id,
        chiefComplaint: 'Knee sprain during track practice',
      });

      await service.recordVitals(
        tenantId,
        pat.id,
        { bpSystolic: 118, bpDiastolic: 76, pulseRate: 64, heightCm: 190, weightKg: 95 },
        enc.id,
      );

      const ehr = await service.getPatientEhrSummary(tenantId, pat.id);
      expect(ehr.patient.mrn).toBe(pat.mrn);
      expect(ehr.encountersCount).toBe(1);
      expect(ehr.latestVitals?.bpSystolic).toBe(118);
      expect(ehr.latestVitals?.bmi).toBe(26.32); // 95 / 1.9^2
    });

    it('should produce live operational dashboard metrics', async () => {
      const metrics = await service.getDashboardMetrics(tenantId);
      expect(metrics).toBeDefined();
      expect(metrics.todayAppointmentsCount).toBeGreaterThanOrEqual(0);
      expect(metrics.waitingPatientsCount).toBeGreaterThanOrEqual(0);
      expect(metrics.todayRevenueAmount).toBeGreaterThanOrEqual(0);
      expect(metrics.timestamp).toBeDefined();
    });
  });
});
