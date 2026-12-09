/**
 * @fileoverview Phase 1 Core Clinical CRUD, Queue Lifecycle, SOAP Edits & Role Telemetry E2E Suite
 * @module test/phase1-clinical-crud.e2e-spec
 */

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { createValidationPipe } from '../src/common/pipes/validation.pipe';

describe('Phase 1 Clinical CRUD, Queue Dispatch & Role Telemetry E2E', () => {
  let app: INestApplication;
  let adminToken: string;
  let doctorToken: string;
  let receptionistToken: string;
  let nurseToken: string;
  let pharmacistToken: string;

  const login = async (email: string) => {
    const res = await request(app.getHttpServer())
      .post('/iam/login')
      .send({ email, password: 'Admin123!' })
      .expect(200);
    return res.body.data.token as string;
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(createValidationPipe());
    await app.init();

    adminToken = await login('admin@elovira.dev');
    doctorToken = await login('dr.smith@elovira.dev');
    receptionistToken = await login('receptionist@elovira.dev');
    nurseToken = await login('nurse.sarah@elovira.dev');
    pharmacistToken = await login('pharmacist@elovira.dev');
  }, 30000);

  afterAll(async () => {
    if (app) await app.close();
  });

  it('supports Practitioner POST -> GET -> PATCH -> soft-DELETE lifecycle', async () => {
    const license = `MD-E2E-${Date.now().toString().slice(-6)}`;
    const createRes = await request(app.getHttpServer())
      .post('/clinic/practitioners')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        licenseNumber: license,
        firstName: 'Maya',
        lastName: 'Lin',
        specialty: 'Neurology',
        consultationFee: 180,
      })
      .expect(201);

    const docId = createRes.body.data.id as string;
    const getRes = await request(app.getHttpServer())
      .get(`/clinic/practitioners/${docId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(getRes.body.data.specialty).toBe('Neurology');

    const patchRes = await request(app.getHttpServer())
      .patch(`/clinic/practitioners/${docId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ consultationFee: 210 })
      .expect(200);
    expect(patchRes.body.data.consultationFee).toBe(210);

    await request(app.getHttpServer())
      .delete(`/clinic/practitioners/${docId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
  });

  it('supports Patient POST -> PATCH -> soft-DELETE (hidden from active search)', async () => {
    const uniq = Date.now().toString().slice(-6);
    const patRes = await request(app.getHttpServer())
      .post('/clinic/patients')
      .set('Authorization', `Bearer ${receptionistToken}`)
      .send({
        firstName: 'PhaseOne',
        lastName: `Patient${uniq}`,
        dateOfBirth: '1991-05-12',
        gender: 'FEMALE',
        phone: `+1555${uniq}`,
        city: 'Austin',
      })
      .expect(201);

    const patId = patRes.body.data.id as string;
    const patchRes = await request(app.getHttpServer())
      .patch(`/clinic/patients/${patId}`)
      .set('Authorization', `Bearer ${receptionistToken}`)
      .send({ city: 'Dallas', bloodGroup: 'O+' })
      .expect(200);
    expect(patchRes.body.data.city).toBe('Dallas');

    await request(app.getHttpServer())
      .delete(`/clinic/patients/${patId}`)
      .set('Authorization', `Bearer ${receptionistToken}`)
      .expect(200);

    const searchRes = await request(app.getHttpServer())
      .get(`/clinic/patients?q=Patient${uniq}`)
      .set('Authorization', `Bearer ${receptionistToken}`)
      .expect(200);
    expect((searchRes.body.data as Array<{ id: string }>).find((p) => p.id === patId)).toBeUndefined();
  });

  it('supports Appointment GET -> PATCH reschedule + slot collision protection (409)', async () => {
    const randomOffsetDays = 30 + Math.floor(Math.random() * 200);
    const slotBase = new Date(Date.now() + randomOffsetDays * 86400000);
    const slot1 = new Date(slotBase.getTime()).toISOString();
    const slot2 = new Date(slotBase.getTime() + 2 * 3600000).toISOString();

    const first = await request(app.getHttpServer())
      .post('/clinic/appointments')
      .set('Authorization', `Bearer ${receptionistToken}`)
      .send({ patientId: 'pat_eleanor_vance', practitionerId: 'prac_dr_smith', startTime: slot1, durationMinutes: 30 })
      .expect(201);

    const second = await request(app.getHttpServer())
      .post('/clinic/appointments')
      .set('Authorization', `Bearer ${receptionistToken}`)
      .send({ patientId: 'pat_james_wilson', practitionerId: 'prac_dr_smith', startTime: slot2, durationMinutes: 30 })
      .expect(201);

    await request(app.getHttpServer())
      .get(`/clinic/appointments/${second.body.data.id}`)
      .set('Authorization', `Bearer ${receptionistToken}`)
      .expect(200);

    // Reschedule second into first slot -> must conflict 409
    await request(app.getHttpServer())
      .patch(`/clinic/appointments/${second.body.data.id}`)
      .set('Authorization', `Bearer ${receptionistToken}`)
      .send({ startTime: slot1 })
      .expect(409);

    await request(app.getHttpServer())
      .post(`/clinic/appointments/${first.body.data.id}/cancel`)
      .set('Authorization', `Bearer ${receptionistToken}`)
      .send({ reason: 'E2E cleanup' })
      .expect(200);

    await request(app.getHttpServer())
      .post(`/clinic/appointments/${second.body.data.id}/cancel`)
      .set('Authorization', `Bearer ${receptionistToken}`)
      .send({ reason: 'E2E cleanup' })
      .expect(200);
  });

  it('supports Queue check-in -> call -> serve -> skip -> cancel transitions', async () => {
    const checkIn = await request(app.getHttpServer())
      .post('/clinic/queue/check-in')
      .set('Authorization', `Bearer ${receptionistToken}`)
      .send({ patientId: 'pat_eleanor_vance', practitionerId: 'prac_dr_chen', priority: 'URGENT' })
      .expect(201);

    const qId = checkIn.body.data.id as string;
    await request(app.getHttpServer()).post(`/clinic/queue/${qId}/call`).set('Authorization', `Bearer ${receptionistToken}`).expect(200);
    await request(app.getHttpServer()).post(`/clinic/queue/${qId}/serve`).set('Authorization', `Bearer ${receptionistToken}`).expect(200);
    await request(app.getHttpServer()).post(`/clinic/queue/${qId}/skip`).set('Authorization', `Bearer ${receptionistToken}`).expect(200);
    await request(app.getHttpServer()).post(`/clinic/queue/${qId}/cancel`).set('Authorization', `Bearer ${receptionistToken}`).expect(200);
  });

  it('supports Encounter SOAP PATCH & locks post-finalization + Medical History/Allergies persistence', async () => {
    const encRes = await request(app.getHttpServer())
      .post('/clinic/encounters')
      .set('Authorization', `Bearer ${doctorToken}`)
      .send({
        patientId: 'pat_eleanor_vance',
        practitionerId: 'prac_dr_smith',
        chiefComplaint: 'Initial cough assessment',
      })
      .expect(201);
    const encId = encRes.body.data.id as string;

    const soapRes = await request(app.getHttpServer())
      .patch(`/clinic/encounters/${encId}`)
      .set('Authorization', `Bearer ${doctorToken}`)
      .send({ assessmentNotes: 'Mild bronchitis', clinicalPlan: 'Hydration and rest' })
      .expect(200);
    expect(soapRes.body.data.assessmentNotes).toBe('Mild bronchitis');

    const listRes = await request(app.getHttpServer())
      .get('/clinic/encounters?patientId=pat_eleanor_vance')
      .set('Authorization', `Bearer ${doctorToken}`)
      .expect(200);
    expect((listRes.body.data as Array<{ id: string }>).some((e) => e.id === encId)).toBe(true);

    await request(app.getHttpServer())
      .post(`/clinic/encounters/${encId}/finalize`)
      .set('Authorization', `Bearer ${doctorToken}`)
      .expect(200);

    await request(app.getHttpServer())
      .patch(`/clinic/encounters/${encId}`)
      .set('Authorization', `Bearer ${doctorToken}`)
      .send({ clinicalPlan: 'Post-finalization tamper' })
      .expect(409);

    await request(app.getHttpServer())
      .put('/clinic/patients/pat_eleanor_vance/history')
      .set('Authorization', `Bearer ${doctorToken}`)
      .send({ chronicConditions: 'Essential Hypertension' })
      .expect(200);

    await request(app.getHttpServer())
      .post('/clinic/patients/pat_eleanor_vance/allergies')
      .set('Authorization', `Bearer ${doctorToken}`)
      .send({ allergen: 'Penicillin', allergenType: 'DRUG', severity: 'SEVERE', reaction: 'Anaphylaxis' })
      .expect(201);

    const histRes = await request(app.getHttpServer())
      .get('/clinic/patients/pat_eleanor_vance/history')
      .set('Authorization', `Bearer ${doctorToken}`)
      .expect(200);
    expect(histRes.body.data.history.chronicConditions).toBe('Essential Hypertension');
    expect(histRes.body.data.allergies.length).toBeGreaterThanOrEqual(1);
  });

  it('serves live PostgreSQL telemetry across all 4 role dashboards', async () => {
    const [adminRes, recRes, nurseRes, pharmRes] = await Promise.all([
      request(app.getHttpServer()).get('/clinic/dashboard/admin').set('Authorization', `Bearer ${adminToken}`).expect(200),
      request(app.getHttpServer()).get('/clinic/dashboard/receptionist').set('Authorization', `Bearer ${receptionistToken}`).expect(200),
      request(app.getHttpServer()).get('/clinic/dashboard/nurse').set('Authorization', `Bearer ${nurseToken}`).expect(200),
      request(app.getHttpServer()).get('/clinic/dashboard/pharmacist').set('Authorization', `Bearer ${pharmacistToken}`).expect(200),
    ]);

    expect(adminRes.body.data.kpis.doctors).toBeDefined();
    expect(Array.isArray(adminRes.body.data.popularDoctors)).toBe(true);
    expect(recRes.body.data.kpis.todayAppointments).toBeGreaterThanOrEqual(0);
    expect(nurseRes.body.data.kpis.vitalsRecordedToday).toBeGreaterThanOrEqual(0);
    expect(pharmRes.body.data.kpis.totalMedicines).toBeGreaterThan(0);
  });
});
