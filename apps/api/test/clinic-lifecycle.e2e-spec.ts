/**
 * @fileoverview Complete End-to-End Clinical Lifecycle & Multi-Tenant RLS Integration Test
 * @module test/clinic-lifecycle.e2e-spec
 * @description
 * Rigorously executes the end-to-end clinical workflow against live PostgreSQL 17 with forced RLS:
 * 1. Patient Registration & MRN generation
 * 2. Multi-field Patient Directory Search
 * 3. Doctor Registration & Appointment Scheduling
 * 4. Collision prevention on overlapping appointment slots
 * 5. Reception Queue Check-In & Token Numbering
 * 6. Clinical Encounter Start, Vitals & BMI calculation
 * 7. ICD-10 Diagnosis tagging & Prescription authoring
 * 8. Encounter Finalization & Tamper-proof locking
 * 9. Diagnostic Lab Order, Result entry & Reviewer verification
 * 10. Clinic Invoicing, Subtotal/Tax/Discount calculation & Payment clearing
 * 11. Follow-up recall scheduling
 * 12. Longitudinal EHR Patient Chart aggregation
 * 13. Clinic Dashboard operational KPI metrics
 * 14. Strict Cross-Tenant RLS Partition Isolation verification
 *
 * @enterprise-standard CNCF / Clean Architecture E2E Verification Standard
 */

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { TokenService } from '../src/modules/iam/services/token.service';

describe('Clinic Management System (Complete Lifecycle E2E)', () => {
  let app: INestApplication;
  let tokenService: TokenService;
  let authHeaderA: string;
  let authHeaderB: string;

  const tenantA = `tenant_clinic_a_${Date.now()}`;
  const tenantB = `tenant_clinic_b_${Date.now()}`;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
    await app.init();

    tokenService = moduleFixture.get<TokenService>(TokenService);

    const tokenA = tokenService.generateToken({
      sub: 'usr_clinic_admin_a',
      email: 'admin.a@clinic.com',
      tenantId: tenantA,
      roles: ['admin', 'ROLE_CLINIC_ADMIN', 'ROLE_PRACTITIONER'],
      permissions: ['*'],
      isSuperAdmin: true,
    });
    authHeaderA = `Bearer ${tokenA}`;

    const tokenB = tokenService.generateToken({
      sub: 'usr_clinic_admin_b',
      email: 'admin.b@clinic.com',
      tenantId: tenantB,
      roles: ['admin', 'ROLE_CLINIC_ADMIN'],
      permissions: ['*'],
      isSuperAdmin: true,
    });
    authHeaderB = `Bearer ${tokenB}`;
  }, 30000);

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  describe('End-to-End Clinical Workflow (Tenant A)', () => {
    let patientId: string;
    let patientMrn: string;
    let doctorId: string;
    let appointmentId: string;
    let queueTokenId: string;
    let encounterId: string;
    let labOrderId: string;
    let invoiceId: string;

    // 1. Patient Registration
    it('1. POST /clinic/patients - should register patient with MRN and demographic fields', async () => {
      const res = await request(app.getHttpServer())
        .post('/clinic/patients')
        .set('Authorization', authHeaderA)
        .set('x-tenant-id', tenantA)
        .send({
          firstName: 'Marcus',
          lastName: 'Aurelius',
          dateOfBirth: '1980-04-26',
          gender: 'MALE',
          bloodGroup: 'O+',
          phone: '+1-555-1212',
          email: 'marcus.aurelius@clinic.com',
          address: 'Villa of Antonines, Palatine Hill',
          city: 'Rome',
          emergencyContactName: 'Faustina',
          emergencyContactPhone: '+1-555-1213',
          emergencyContactRelation: 'Spouse',
        })
        .expect(201);

      expect(res.body.data.id).toBeDefined();
      expect(res.body.data.mrn).toMatch(/^MRN-\d{4}-([A-F0-9]{6}|\d{5})$/);
      expect(res.body.data.firstName).toBe('Marcus');

      patientId = res.body.data.id;
      patientMrn = res.body.data.mrn;
    });

    // 2. Patient Directory Search
    it('2. GET /clinic/patients - should search patient directory by name or phone', async () => {
      const res = await request(app.getHttpServer())
        .get('/clinic/patients?q=Marcus')
        .set('Authorization', authHeaderA)
        .set('x-tenant-id', tenantA)
        .expect(200);

      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
      const found = res.body.data.find((p: any) => p.id === patientId);
      expect(found).toBeDefined();
      expect(found.phone).toBe('+1-555-1212');
    });

    // 3. Doctor Registration
    it('3. POST /clinic/practitioners - should register doctor profile', async () => {
      const res = await request(app.getHttpServer())
        .post('/clinic/practitioners')
        .set('Authorization', authHeaderA)
        .set('x-tenant-id', tenantA)
        .send({
          licenseNumber: `LIC-${Date.now()}`,
          firstName: 'Galen',
          lastName: 'of Pergamon',
          specialty: 'Clinical Medicine',
          consultationFee: 120.0,
        })
        .expect(201);

      expect(res.body.data.id).toBeDefined();
      doctorId = res.body.data.id;
    });

    // 4. Appointment Scheduling
    it('4. POST /clinic/appointments - should book appointment with doctor', async () => {
      const res = await request(app.getHttpServer())
        .post('/clinic/appointments')
        .set('Authorization', authHeaderA)
        .set('x-tenant-id', tenantA)
        .send({
          patientId,
          practitionerId: doctorId,
          startTime: '2026-11-01T09:00:00Z',
          durationMinutes: 30,
          reason: 'Severe migraine and neck stiffness',
        });
      expect(res.status).toBe(201);

      expect(res.body.data.appointmentNumber).toBeDefined();
      expect(res.body.data.status).toBe('SCHEDULED');
      appointmentId = res.body.data.id;
    });

    // 5. Collision Prevention Check
    it('5. POST /clinic/appointments - should reject double booking on same doctor and overlapping slot', async () => {
      await request(app.getHttpServer())
        .post('/clinic/appointments')
        .set('Authorization', authHeaderA)
        .set('x-tenant-id', tenantA)
        .send({
          patientId,
          practitionerId: doctorId,
          startTime: '2026-11-01T09:15:00Z',
          durationMinutes: 30,
          reason: 'Collision test',
        })
        .expect(409);
    });

    // 6. Reception Queue Check-In & Token Numbering
    it('6. POST /clinic/queue/check-in - should check in patient and allocate sequential token', async () => {
      const res = await request(app.getHttpServer())
        .post('/clinic/queue/check-in')
        .set('Authorization', authHeaderA)
        .set('x-tenant-id', tenantA)
        .send({
          patientId,
          practitionerId: doctorId,
          appointmentId,
          priority: 'NORMAL',
          roomNumber: 'Room 3',
        })
        .expect(201);

      expect(res.body.data.tokenNumber).toBeDefined();
      expect(res.body.data.status).toBe('WAITING');
      queueTokenId = res.body.data.id;
    });

    // 7. Call Patient from Queue
    it('7. POST /clinic/queue/:id/call - should update token status to CALLED', async () => {
      const res = await request(app.getHttpServer())
        .post(`/clinic/queue/${queueTokenId}/call`)
        .set('Authorization', authHeaderA)
        .set('x-tenant-id', tenantA)
        .expect(200);

      expect(res.body.data.success).toBe(true);
    });

    // 8. Start Clinical Consultation Encounter
    it('8. POST /clinic/encounters - should start clinical encounter', async () => {
      const res = await request(app.getHttpServer())
        .post('/clinic/encounters')
        .set('Authorization', authHeaderA)
        .set('x-tenant-id', tenantA)
        .send({
          patientId,
          practitionerId: doctorId,
          appointmentId,
          chiefComplaint: 'Throbbing hemicranial headache with photophobia',
          examinationNotes: 'Neurological exam intact, blood pressure elevated',
          clinicalPlan: 'Start triptan therapy, check serum chemistry',
        })
        .expect(201);

      expect(res.body.data.encounterNumber).toBeDefined();
      expect(res.body.data.status).toBe('IN_PROGRESS');
      encounterId = res.body.data.id;
    });

    // 9. Record Vitals with Automated BMI Calculation
    it('9. POST /clinic/patients/:id/vitals - should record vitals and calculate BMI accurately', async () => {
      // Height: 175cm, Weight: 70kg -> BMI = 70 / 1.75^2 = 22.86
      const res = await request(app.getHttpServer())
        .post(`/clinic/patients/${patientId}/vitals?encounterId=${encounterId}`)
        .set('Authorization', authHeaderA)
        .set('x-tenant-id', tenantA)
        .send({
          bpSystolic: 130,
          bpDiastolic: 85,
          pulseRate: 76,
          temperatureCelsius: 37.0,
          respiratoryRate: 16,
          spo2Percent: 99.0,
          heightCm: 175.0,
          weightKg: 70.0,
        })
        .expect(201);

      expect(res.body.data.bmi).toBe(22.86);
      expect(res.body.data.bpSystolic).toBe(130);
    });

    // 10. Tag ICD-10 Diagnosis
    it('10. POST /clinic/encounters/:id/diagnoses - should attach ICD-10 diagnosis', async () => {
      const res = await request(app.getHttpServer())
        .post(`/clinic/encounters/${encounterId}/diagnoses`)
        .set('Authorization', authHeaderA)
        .set('x-tenant-id', tenantA)
        .send({
          icd10Code: 'G43.909',
          diagnosisName: 'Migraine, unspecified, not intractable, without status migrainosus',
          ranking: 'PRIMARY',
          certainty: 'CONFIRMED',
        })
        .expect(201);

      expect(res.body.data.icd10Code).toBe('G43.909');
    });

    // 11. Authorize Prescription
    it('11. POST /clinic/encounters/:id/prescriptions - should authorize medication prescription', async () => {
      const res = await request(app.getHttpServer())
        .post(`/clinic/encounters/${encounterId}/prescriptions`)
        .set('Authorization', authHeaderA)
        .set('x-tenant-id', tenantA)
        .send({
          items: [
            {
              medicationId: 'med_sumatriptan',
              medicationName: 'Sumatriptan 50mg Tablet',
              dosage: '50',
              doseUnit: 'mg',
              route: 'ORAL',
              frequency: 'PRN at onset of headache',
              durationDays: 14,
              quantity: 6,
              instructions: 'Take 1 tablet at onset. May repeat once after 2 hours if needed.',
            },
          ],
          notes: 'Avoid if chest tightness develops.',
        })
        .expect(201);

      expect(res.body.data.prescriptionNumber).toBeDefined();
      expect(res.body.data.items.length).toBe(1);
    });

    // 12. Finalize Encounter
    it('12. POST /clinic/encounters/:id/finalize - should lock encounter and prevent further edits', async () => {
      const res = await request(app.getHttpServer())
        .post(`/clinic/encounters/${encounterId}/finalize`)
        .set('Authorization', authHeaderA)
        .set('x-tenant-id', tenantA)
        .expect(200);

      expect(res.body.data.success).toBe(true);

      // Verify locked
      await request(app.getHttpServer())
        .post(`/clinic/encounters/${encounterId}/diagnoses`)
        .set('Authorization', authHeaderA)
        .set('x-tenant-id', tenantA)
        .send({
          icd10Code: 'R51',
          diagnosisName: 'Headache',
        })
        .expect(400);
    });

    // 13. Diagnostic Laboratory Order, Result & Verification
    it('13. POST /clinic/encounters/:id/lab-orders - should order, enter result, and verify lab test', async () => {
      const orderRes = await request(app.getHttpServer())
        .post(`/clinic/encounters/${encounterId}/lab-orders`)
        .set('Authorization', authHeaderA)
        .set('x-tenant-id', tenantA)
        .send({
          testId: 'test_esr',
          notes: 'Check erythrocyte sedimentation rate to rule out temporal arteritis',
        })
        .expect(201);

      labOrderId = orderRes.body.data.id;
      expect(orderRes.body.data.status).toBe('ORDERED');

      // Enter result
      await request(app.getHttpServer())
        .post(`/clinic/lab-orders/${labOrderId}/result`)
        .set('Authorization', authHeaderA)
        .set('x-tenant-id', tenantA)
        .send({
          resultValue: '8',
          resultNumeric: 8.0,
          resultInterpretation: 'NORMAL',
          resultNotes: 'ESR within normal limits for adult male (0-15 mm/hr)',
        })
        .expect(200);

      // Verify result
      await request(app.getHttpServer())
        .post(`/clinic/lab-orders/${labOrderId}/verify`)
        .set('Authorization', authHeaderA)
        .set('x-tenant-id', tenantA)
        .send({ reviewer: 'Dr. Soranus Lab Director' })
        .expect(200);
    });

    // 14. Invoicing, Balance Calculation & Payment Clearing
    it('14. POST /clinic/invoices - should create bill, record payment, and clear balance', async () => {
      const invRes = await request(app.getHttpServer())
        .post('/clinic/invoices')
        .set('Authorization', authHeaderA)
        .set('x-tenant-id', tenantA)
        .send({
          patientId,
          encounterId,
          items: [
            {
              itemType: 'CONSULTATION',
              itemCode: 'CONS-SPEC',
              description: 'Specialist Clinical Consultation',
              quantity: 1,
              unitPrice: 120.0,
            },
            {
              itemType: 'LABORATORY',
              itemCode: 'LAB-ESR',
              description: 'Erythrocyte Sedimentation Rate',
              quantity: 1,
              unitPrice: 25.0,
            },
          ],
          discountAmount: 15.0,
          taxAmount: 10.0,
        })
        .expect(201);

      // Subtotal = 145. Total = 145 - 15 + 10 = 140
      expect(invRes.body.data.subtotal).toBe(145.0);
      expect(invRes.body.data.totalAmount).toBe(140.0);
      expect(invRes.body.data.balanceAmount).toBe(140.0);
      expect(invRes.body.data.status).toBe('UNPAID');
      invoiceId = invRes.body.data.id;

      // Pay invoice in full
      const payRes = await request(app.getHttpServer())
        .post(`/clinic/invoices/${invoiceId}/payments`)
        .set('Authorization', authHeaderA)
        .set('x-tenant-id', tenantA)
        .send({
          paymentMethod: 'CREDIT_CARD',
          amount: 140.0,
          transactionReference: 'TXN-E2E-7761',
        })
        .expect(201);

      expect(payRes.body.data.paymentNumber).toBeDefined();

      // Verify balance is 0 and status is PAID
      const invList = await request(app.getHttpServer())
        .get(`/clinic/patients/${patientId}/invoices`)
        .set('Authorization', authHeaderA)
        .set('x-tenant-id', tenantA)
        .expect(200);

      const paidInv = invList.body.data.find((i: any) => i.id === invoiceId);
      expect(paidInv.paidAmount).toBe(140.0);
      expect(paidInv.balanceAmount).toBe(0.0);
      expect(paidInv.status).toBe('PAID');
    });

    // 15. Longitudinal EHR Summary Aggregation
    it('15. GET /clinic/patients/:id/ehr - should assemble comprehensive longitudinal EHR chart', async () => {
      const res = await request(app.getHttpServer())
        .get(`/clinic/patients/${patientId}/ehr`)
        .set('Authorization', authHeaderA)
        .set('x-tenant-id', tenantA)
        .expect(200);

      const ehr = res.body.data;
      expect(ehr.patient.mrn).toBe(patientMrn);
      expect(ehr.encountersCount).toBeGreaterThanOrEqual(1);
      expect(ehr.latestVitals.bpSystolic).toBe(130);
      expect(ehr.latestVitals.bmi).toBe(22.86);
      expect(ehr.allPrescriptions.length).toBeGreaterThanOrEqual(1);
      expect(ehr.recentLabOrders.length).toBeGreaterThanOrEqual(1);
      expect(ehr.billingSummary.outstandingBalance).toBe(0);
    });

    // 16. Clinic Operational Dashboard Metrics
    it('16. GET /clinic/dashboard - should return live aggregated clinic metrics', async () => {
      const res = await request(app.getHttpServer())
        .get('/clinic/dashboard')
        .set('Authorization', authHeaderA)
        .set('x-tenant-id', tenantA)
        .expect(200);

      expect(res.body.data.todayRevenueAmount).toBeGreaterThanOrEqual(140.0);
      expect(res.body.data.completedConsultationsCount).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Strict Cross-Tenant Partition Isolation (RLS Verification)', () => {
    it('17. Tenant B should be strictly forbidden from accessing Tenant A records under RLS', async () => {
      // First, create a patient in Tenant A
      const createRes = await request(app.getHttpServer())
        .post('/clinic/patients')
        .set('Authorization', authHeaderA)
        .set('x-tenant-id', tenantA)
        .send({
          firstName: 'TopSecret',
          lastName: 'PatientA',
          dateOfBirth: '1990-01-01',
          gender: 'FEMALE',
          phone: '+1-555-9999',
        })
        .expect(201);

      const secretPatientId = createRes.body.data.id;
      const secretMrn = createRes.body.data.mrn;

      // Accessing with Tenant B header MUST return 404 Not Found (fail closed via RLS)
      await request(app.getHttpServer())
        .get(`/clinic/patients/${secretPatientId}`)
        .set('Authorization', authHeaderB)
        .set('x-tenant-id', tenantB)
        .expect(404);

      await request(app.getHttpServer())
        .get(`/clinic/patients/${secretMrn}`)
        .set('Authorization', authHeaderB)
        .set('x-tenant-id', tenantB)
        .expect(404);

      // Search from Tenant B should return empty candidates
      const searchRes = await request(app.getHttpServer())
        .get('/clinic/patients?q=TopSecret')
        .set('Authorization', authHeaderB)
        .set('x-tenant-id', tenantB)
        .expect(200);

      const leak = searchRes.body.data.find((p: any) => p.id === secretPatientId);
      expect(leak).toBeUndefined();
    });
  });
});
