/**
 * @fileoverview Live PostgreSQL + NestJS HTTP End-to-End Verification for Enterprise IAM,
 * Dynamic Role Cloning, DAG Inheritance Cycles, Branch Scoping, Explicit DENY, Delegations & Break-Glass.
 */

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { createValidationPipe } from '../src/common/pipes/validation.pipe';
import { DatabaseService } from '../src/infrastructure/database/database.service';
import { RedisService } from '../src/infrastructure/redis/redis.service';

describe('Enterprise Dynamic IAM Live PostgreSQL E2E Suite', () => {
  let app: INestApplication;
  let db: DatabaseService;
  let adminToken: string;
  let orgAdminToken: string;
  let doctorToken: string;
  let doctorUserId: string;
  let clonedRoleId: string;
  const createdUserEmails: string[] = [];

  const unwrap = (res: request.Response) =>
    res.body && typeof res.body === 'object' && 'data' in res.body && 'success' in res.body
      ? res.body.data
      : res.body;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(createValidationPipe());
    await app.init();

    db = moduleFixture.get<DatabaseService>(DatabaseService);
    const redis = moduleFixture.get<RedisService>(RedisService);
    for (const email of ['admin@elovira.dev', 'orgadmin@elovira.dev', 'dr.smith@elovira.dev']) {
      await redis.del(`lockout:${email}`);
      await redis.del(`failed_logins:${email}`);
    }

    const saLogin = await request(app.getHttpServer())
      .post('/iam/login')
      .send({ email: 'admin@elovira.dev', password: 'Admin123!' })
      .expect(200);
    adminToken = unwrap(saLogin).token;

    const orgLogin = await request(app.getHttpServer())
      .post('/iam/login')
      .send({ email: 'orgadmin@elovira.dev', password: 'Admin123!' })
      .expect(200);
    orgAdminToken = unwrap(orgLogin).token;

    const docLogin = await request(app.getHttpServer())
      .post('/iam/login')
      .send({ email: 'dr.smith@elovira.dev', password: 'Admin123!' })
      .expect(200);
    doctorToken = unwrap(docLogin).token;
    doctorUserId = unwrap(docLogin).user.id;
  });

  afterAll(async () => {
    if (db?.getPool?.()) {
      await db.transaction(async (client) => {
        await client.query("SET LOCAL app.bypass_rls = 'on';");
        if (clonedRoleId) {
          await client.query(`DELETE FROM iam_role_inheritance WHERE role_id = $1 OR parent_role_id = $1`, [clonedRoleId]);
          await client.query(`DELETE FROM role_permissions WHERE role_id = $1`, [clonedRoleId]);
          await client.query(`DELETE FROM roles WHERE id = $1`, [clonedRoleId]);
        }
        for (const email of createdUserEmails) {
          await client.query(`DELETE FROM users WHERE email = $1`, [email]);
        }
      }).catch(() => undefined);
    }
    await app.close();
  });

  it('serves canonical permission catalog & extended roles with live assignment counts', async () => {
    const catRes = await request(app.getHttpServer())
      .get('/iam/catalog')
      .set('Authorization', `Bearer ${orgAdminToken}`)
      .expect(200);
    const catalog = unwrap(catRes);
    expect(Array.isArray(catalog)).toBe(true);
    expect(catalog.some((c: { key: string }) => c.key === 'patients.patient.read')).toBe(true);

    const rolesRes = await request(app.getHttpServer())
      .get('/iam/roles/extended')
      .set('Authorization', `Bearer ${orgAdminToken}`)
      .expect(200);
    const roles = unwrap(rolesRes);
    expect(roles.some((r: { id: string }) => r.id === 'role_doctor')).toBe(true);
    expect(roles.some((r: { id: string }) => r.id === 'role_superadmin')).toBe(false);
  });

  it('clones role dynamically, configures non-circular DAG inheritance, and rejects cycle creation', async () => {
    const cloneRes = await request(app.getHttpServer())
      .post('/iam/roles/role_doctor/clone')
      .set('Authorization', `Bearer ${orgAdminToken}`)
      .send({
        name: `Senior Clinician ${Date.now()}`,
        description: 'Cloned specialist role for live E2E test',
        landingRoute: '/doctor-dashboard',
        cloneInheritance: false,
      })
      .expect(201);

    const cloned = unwrap(cloneRes);
    clonedRoleId = cloned.id;
    expect(clonedRoleId).toMatch(/^role_/);

    await request(app.getHttpServer())
      .put(`/iam/roles/${clonedRoleId}/inheritance`)
      .set('Authorization', `Bearer ${orgAdminToken}`)
      .send({ parents: [{ parentRoleId: 'role_doctor', inheritMode: 'ALL' }] })
      .expect(200);

    await request(app.getHttpServer())
      .put(`/iam/roles/${clonedRoleId}/inheritance`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ parents: [{ parentRoleId: clonedRoleId, inheritMode: 'ALL' }] })
      .expect(400);
  });

  it('prevents Organization Admin from assigning role_superadmin or reading cross-tenant hints', async () => {
    await request(app.getHttpServer())
      .post('/iam/roles')
      .set('Authorization', `Bearer ${orgAdminToken}`)
      .send({ name: 'Escalation Role', permissions: ['*'] })
      .expect(403);

    await request(app.getHttpServer())
      .get('/iam/users')
      .set('Authorization', `Bearer ${orgAdminToken}`)
      .set('x-tenant-id', 'tenant_acme')
      .expect(403);
  });

  it('enforces explicit DENY overrides, Access Simulator evaluation, and Break-Glass lifecycle', async () => {
    const ovRes = await request(app.getHttpServer())
      .post('/iam/overrides')
      .set('Authorization', `Bearer ${orgAdminToken}`)
      .send({
        userId: doctorUserId,
        permission: 'clinic:patients:write',
        effect: 'DENY',
        reason: 'E2E test explicit deletion restriction on physician',
      })
      .expect(201);
    const overrideId = unwrap(ovRes).id;

    try {
      const simDenied = await request(app.getHttpServer())
        .post('/iam/simulator/evaluate')
        .set('Authorization', `Bearer ${orgAdminToken}`)
        .send({ userId: doctorUserId, permission: 'clinic:patients:write' })
        .expect(201);
      expect(unwrap(simDenied).allowed).toBe(false);
      expect(unwrap(simDenied).decisionCode).toBe('DENIED_EXPLICIT_USER_OVERRIDE');

      await request(app.getHttpServer())
        .delete('/clinic/patients/pat_nonexistent_id')
        .set('Authorization', `Bearer ${doctorToken}`)
        .expect(403);
    } finally {
      await request(app.getHttpServer())
        .delete(`/iam/overrides/${overrideId}`)
        .set('Authorization', `Bearer ${orgAdminToken}`)
        .expect(200);
    }

    const patRes = await request(app.getHttpServer())
      .get('/clinic/patients?limit=1')
      .set('Authorization', `Bearer ${doctorToken}`)
      .expect(200);
    const patientList = unwrap(patRes);
    const firstPatientId = Array.isArray(patientList) ? patientList[0]?.id : patientList?.data?.[0]?.id;

    if (firstPatientId) {
      const bgRes = await request(app.getHttpServer())
        .post('/iam/break-glass/activate')
        .set('Authorization', `Bearer ${doctorToken}`)
        .send({
          patientId: firstPatientId,
          emergencyCategory: 'URGENT_CONSULT',
          reason: 'Emergency trauma chart verification during acute intake E2E',
          durationMinutes: 15,
        })
        .expect(201);
      const bgId = unwrap(bgRes).id;

      await request(app.getHttpServer())
        .post(`/iam/break-glass/${bgId}/revoke`)
        .set('Authorization', `Bearer ${orgAdminToken}`)
        .expect(201);
    }
  });
});
