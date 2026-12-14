/**
 * @fileoverview Enterprise Unified Dashboard Telemetry & Personalization Persistence E2E Matrix
 * @module test/unified-dashboard.e2e-spec
 */

import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { createValidationPipe } from '../src/common/pipes/validation.pipe';

describe('Unified Enterprise Dashboard & Preferences E2E', () => {
  let app: INestApplication;

  const loginAs = async (email: string, password = 'Admin123!') => {
    const res = await request(app.getHttpServer())
      .post('/iam/login')
      .send({ email, password })
      .expect(200);
    return {
      token: (res.body.data?.token || res.body.token) as string,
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

  it('serves all 10 live PostgreSQL dashboard sections to SuperAdmin and Org Admin with date filters', async () => {
    const admin = await loginAs('admin@elovira.dev');
    const orgAdmin = await loginAs('orgadmin@elovira.dev');

    const today = new Date().toISOString().slice(0, 10);
    const saRes = await request(app.getHttpServer())
      .get(`/clinic/dashboard/unified?from=2025-01-01&to=${today}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .expect(200);

    const saPayload = saRes.body.data || saRes.body;
    expect(saPayload.authorizedSections).toEqual([
      'executive',
      'clinical',
      'front_desk',
      'workforce',
      'financial',
      'pharmacy',
      'diagnostics',
      'patients',
      'administration',
      'reports',
    ]);
    expect(saPayload.scopeContext.isSuperAdmin).toBe(true);
    expect(typeof saPayload.executive.patientsCount).toBe('number');
    expect(typeof saPayload.financial.netRevenue).toBe('number');
    expect(typeof saPayload.diagnostics.pendingLabOrders).toBe('number');
    expect(typeof saPayload.workforce.totalStaff).toBe('number');
    expect(typeof saPayload.administration.configuredRoles).toBe('number');

    const oaRes = await request(app.getHttpServer())
      .get('/clinic/dashboard/unified')
      .set('Authorization', `Bearer ${orgAdmin.token}`)
      .expect(200);
    const oaPayload = oaRes.body.data || oaRes.body;
    expect(oaPayload.scopeContext.isSuperAdmin).toBe(false);
    expect(oaPayload.authorizedSections).toContain('executive');
    expect(oaPayload.authorizedSections).toContain('administration');
  });

  it('blocks unauthorized section queries at the backend API boundary for clinical roles', async () => {
    const doctor = await loginAs('dr.smith@elovira.dev');

    const res = await request(app.getHttpServer())
      .get('/clinic/dashboard/unified')
      .set('Authorization', `Bearer ${doctor.token}`)
      .expect(200);

    const payload = res.body.data || res.body;
    expect(payload.authorizedSections).toContain('clinical');
    expect(payload.authorizedSections).toContain('patients');
    expect(payload.authorizedSections).not.toContain('financial');
    expect(payload.authorizedSections).not.toContain('pharmacy');
    expect(payload.authorizedSections).not.toContain('administration');
    expect(payload.financial).toBeUndefined();
    expect(payload.pharmacy).toBeUndefined();

    // Direct API request targeting forbidden section must fail closed with 403
    await request(app.getHttpServer())
      .get('/clinic/dashboard/unified?section=financial')
      .set('Authorization', `Bearer ${doctor.token}`)
      .expect(403);
  });

  it('persists personalized widget preferences per user and sanitizes unauthorized widgets', async () => {
    const pharmacist = await loginAs('pharmacist@elovira.dev');

    const saveRes = await request(app.getHttpServer())
      .put('/clinic/dashboard/preferences')
      .set('Authorization', `Bearer ${pharmacist.token}`)
      .send({
        viewId: 'overview',
        layout: [
          { widgetId: 'fin_overview', order: 0, visible: true, size: 'full' },
          { widgetId: 'pharm_overview', order: 1, visible: true, size: 'lg' },
          { widgetId: 'pat_overview', order: 2, visible: false, size: 'md' },
        ],
        filters: { preset: '7d' },
      })
      .expect(200);

    const saved = saveRes.body.data || saveRes.body;
    expect(saved.isCustom).toBe(true);
    expect(saved.layout.some((w: { widgetId: string }) => w.widgetId === 'fin_overview')).toBe(false);
    expect(saved.layout.find((w: { widgetId: string }) => w.widgetId === 'pharm_overview')?.size).toBe('lg');

    const getRes = await request(app.getHttpServer())
      .get('/clinic/dashboard/preferences?view=overview')
      .set('Authorization', `Bearer ${pharmacist.token}`)
      .expect(200);
    const loaded = getRes.body.data || getRes.body;
    expect(loaded.isCustom).toBe(true);
    expect(loaded.filters?.preset).toBe('7d');

    const resetRes = await request(app.getHttpServer())
      .delete('/clinic/dashboard/preferences?view=overview')
      .set('Authorization', `Bearer ${pharmacist.token}`)
      .expect(200);
    const reset = resetRes.body.data || resetRes.body;
    expect(reset.isCustom).toBe(false);
  });
});
