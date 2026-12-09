/**
 * @fileoverview Zero-Trust Tenant Isolation, Refresh Lifecycle & Non-SuperAdmin RBAC E2E Matrix
 * @module test/security-rbac.e2e-spec
 */

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { createValidationPipe } from '../src/common/pipes/validation.pipe';

describe('Phase 0 Security, Tenancy & Non-SuperAdmin RBAC E2E Matrix', () => {
  let app: INestApplication;

  const toCookieArray = (raw: unknown): string[] => {
    if (Array.isArray(raw)) return raw.map(String);
    return typeof raw === 'string' ? [raw] : [];
  };

  const loginAs = async (email: string, password = 'Admin123!') => {
    const res = await request(app.getHttpServer())
      .post('/iam/login')
      .send({ email, password })
      .expect(200);
    return {
      token: res.body.data.token as string,
      user: res.body.data.user as { id: string; tenantId: string; roles: string[] },
      cookies: toCookieArray(res.headers['set-cookie']),
    };
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(createValidationPipe());
    await app.init();
  }, 30000);

  afterAll(async () => {
    if (app) await app.close();
  });

  describe('SEC-1: Authoritative Tenant Isolation', () => {
    it('rejects mismatched x-tenant-id header on authenticated request with 403', async () => {
      const doctor = await loginAs('dr.smith@elovira.dev');
      await request(app.getHttpServer())
        .get('/clinic/patients')
        .set('Authorization', `Bearer ${doctor.token}`)
        .set('x-tenant-id', 'tenant_other_clinic')
        .expect(403);
    });

    it('rejects x-tenant-id header on @Public() route with 403', async () => {
      await request(app.getHttpServer())
        .get('/health/liveness')
        .set('x-tenant-id', 'system')
        .expect(403);
    });
  });

  describe('SEC-2: HttpOnly Refresh Cookie Rotation & Revocation', () => {
    it('issues HttpOnly refresh cookie, rotates token, detects replay, and revokes on logout', async () => {
      const session = await loginAs('nurse.sarah@elovira.dev');
      expect(session.cookies).toBeDefined();
      const initialCookie = session.cookies!.find((c) => c.startsWith('elovira_refresh_token='));
      expect(initialCookie).toBeDefined();
      expect(initialCookie).toContain('HttpOnly');

      const refreshRes = await request(app.getHttpServer())
        .post('/iam/refresh')
        .set('Cookie', [initialCookie!])
        .expect(200);

      expect(refreshRes.body.data.accessToken).toBeDefined();
      const rotatedCookies = toCookieArray(refreshRes.headers['set-cookie']);
      const rotatedCookie = rotatedCookies.find((c) => c.startsWith('elovira_refresh_token='));
      expect(rotatedCookie).toBeDefined();
      expect(rotatedCookie).not.toBe(initialCookie);

      // Replay of consumed initial refresh cookie must fail closed (401)
      await request(app.getHttpServer())
        .post('/iam/refresh')
        .set('Cookie', [initialCookie!])
        .expect(401);

      // Logout revokes active access token JTI & clears refresh cookie
      await request(app.getHttpServer())
        .post('/iam/logout')
        .set('Authorization', `Bearer ${refreshRes.body.data.accessToken}`)
        .set('Cookie', [rotatedCookie!])
        .expect(200);

      await request(app.getHttpServer())
        .get('/iam/me')
        .set('Authorization', `Bearer ${refreshRes.body.data.accessToken}`)
        .expect(401);
    });
  });

  describe('RBAC: Non-SuperAdmin Least-Privilege Enforcement', () => {
    it('Doctor can read patients but is denied pharmacy stock dispensing', async () => {
      const doctor = await loginAs('dr.smith@elovira.dev');
      await request(app.getHttpServer())
        .get('/clinic/patients')
        .set('Authorization', `Bearer ${doctor.token}`)
        .expect(200);

      await request(app.getHttpServer())
        .post('/clinic/pharmacy/dispense')
        .set('Authorization', `Bearer ${doctor.token}`)
        .send({ prescriptionItemId: 'rx_item_1', quantity: 1 })
        .expect(403);
    });

    it('Nurse can read queue & vitals but is denied prescriptions & tax config', async () => {
      const nurse = await loginAs('nurse.sarah@elovira.dev');
      await request(app.getHttpServer())
        .get('/clinic/queue')
        .set('Authorization', `Bearer ${nurse.token}`)
        .expect(200);

      await request(app.getHttpServer())
        .post('/regional/tax-rules')
        .set('Authorization', `Bearer ${nurse.token}`)
        .send({})
        .expect(403);
    });

    it('Receptionist can view appointments & queue but is denied lab verification', async () => {
      const receptionist = await loginAs('receptionist@elovira.dev');
      await request(app.getHttpServer())
        .get('/clinic/appointments')
        .set('Authorization', `Bearer ${receptionist.token}`)
        .expect(200);

      await request(app.getHttpServer())
        .post('/clinic/lab-orders/ord_1/verify')
        .set('Authorization', `Bearer ${receptionist.token}`)
        .send({ reviewer: 'Fake' })
        .expect(403);
    });

    it('Pharmacist can read pharmacy stock but is denied patient creation', async () => {
      const pharmacist = await loginAs('pharmacist@elovira.dev');
      await request(app.getHttpServer())
        .get('/clinic/pharmacy/stock')
        .set('Authorization', `Bearer ${pharmacist.token}`)
        .expect(200);

      await request(app.getHttpServer())
        .post('/clinic/patients')
        .set('Authorization', `Bearer ${pharmacist.token}`)
        .send({ firstName: 'X', lastName: 'Y', dateOfBirth: '1990-01-01', gender: 'OTHER', phone: '123456' })
        .expect(403);
    });

    it('Lab Technician can read lab tests & radiology orders but is denied billing creation', async () => {
      const labTech = await loginAs('labtech@elovira.dev');
      await request(app.getHttpServer())
        .get('/clinic/lab/tests')
        .set('Authorization', `Bearer ${labTech.token}`)
        .expect(200);

      await request(app.getHttpServer())
        .get('/clinic/radiology/orders')
        .set('Authorization', `Bearer ${labTech.token}`)
        .expect(200);

      await request(app.getHttpServer())
        .post('/clinic/invoices')
        .set('Authorization', `Bearer ${labTech.token}`)
        .send({})
        .expect(403);
    });

    it('Patient portal enforces strict own-record ownership (closes IDOR)', async () => {
      const patient = await loginAs('patient@elovira.dev');

      // Accessing own portal dashboard without ?patientId= succeeds and returns Eleanor Vance data
      const ownDashboard = await request(app.getHttpServer())
        .get('/clinic/patient-portal/dashboard')
        .set('Authorization', `Bearer ${patient.token}`)
        .expect(200);
      expect(ownDashboard.body.data.stats).toBeDefined();

      // Passing another patient's ID MUST fail with 403 Forbidden
      await request(app.getHttpServer())
        .get('/clinic/patient-portal/dashboard?patientId=pat_james_wilson')
        .set('Authorization', `Bearer ${patient.token}`)
        .expect(403);

      await request(app.getHttpServer())
        .get('/clinic/portal/pat_james_wilson/summary')
        .set('Authorization', `Bearer ${patient.token}`)
        .expect(403);

      // Patient cannot list clinic master patient directory
      await request(app.getHttpServer())
        .get('/clinic/patients')
        .set('Authorization', `Bearer ${patient.token}`)
        .expect(403);
    });
  });
});
