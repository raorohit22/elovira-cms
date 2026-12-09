/**
 * @fileoverview Phase 5 Enterprise Platform & Specialty Clinical End-to-End Integration Suite
 * @module test/phase5-specialty-enterprise.e2e-spec
 */

import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { createValidationPipe } from '../src/common/pipes/validation.pipe';

describe('Phase 5: Specialty Clinical & Enterprise Capabilities E2E', () => {
  let app: INestApplication;
  let adminToken: string;
  let patientId = '';
  let doctorId = '';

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
    const uniq = Date.now().toString().slice(-6);

    const docRes = await request(app.getHttpServer())
      .post('/clinic/practitioners')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ licenseNumber: `MD-P5-${uniq}`, firstName: 'Elena', lastName: 'Voss', specialty: 'Endocrinology', consultationFee: 180 })
      .expect(201);
    doctorId = docRes.body.data.id as string;

    const patRes = await request(app.getHttpServer())
      .post('/clinic/patients')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        firstName: 'PhaseFive',
        lastName: `Patient${uniq}`,
        dateOfBirth: '1986-04-12',
        gender: 'FEMALE',
        phone: `+155577${uniq}`,
        email: `p5-${uniq}@elovira.test`,
      })
      .expect(201);
    patientId = patRes.body.data.id as string;
  });

  afterAll(async () => {
    if (app) await app.close();
  });

  it('persists multi-location branches CRUD & executes geofence check-in audit', async () => {
    const uniq = Date.now().toString().slice(-5);
    const branchRes = await request(app.getHttpServer())
      .post('/clinic/branches')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ code: `BR-P5-${uniq}`, name: 'Westside Clinical Annex', city: 'Boston', latitude: 42.3601, longitude: -71.0589 })
      .expect(201);
    const branchId = branchRes.body.data.id as string;

    const zoneRes = await request(app.getHttpServer())
      .post('/primitives/spatial/zones')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Westside Campus', code: `GZ-P5-${uniq}`, branchId, fenceType: 'CIRCLE', centerLatitude: 42.3601, centerLongitude: -71.0589, radiusMeters: 300 })
      .expect(201);
    const zoneId = zoneRes.body.data.id as string;

    const inside = await request(app.getHttpServer())
      .post(`/primitives/spatial/zones/${zoneId}/check-in`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ latitude: 42.3603, longitude: -71.0588, subjectType: 'STAFF' })
      .expect(201);
    expect(inside.body.data.isInside).toBe(true);
    expect(inside.body.data.eventType).toBe('CHECK_IN_INSIDE');

    const outside = await request(app.getHttpServer())
      .post(`/primitives/spatial/zones/${zoneId}/check-in`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ latitude: 42.38, longitude: -71.09, subjectType: 'STAFF' })
      .expect(201);
    expect(outside.body.data.isInside).toBe(false);
    expect(outside.body.data.eventType).toBe('CHECK_IN_OUTSIDE');

    const eventsRes = await request(app.getHttpServer())
      .get(`/primitives/spatial/events?zoneId=${zoneId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(eventsRes.body.data.length).toBeGreaterThanOrEqual(2);

    await request(app.getHttpServer()).delete(`/primitives/spatial/zones/${zoneId}`).set('Authorization', `Bearer ${adminToken}`).expect(200);
    await request(app.getHttpServer()).delete(`/clinic/branches/${branchId}`).set('Authorization', `Bearer ${adminToken}`).expect(200);
  });

  it('persists white-label branding, localization dictionaries, and Customization Studio fields', async () => {
    await request(app.getHttpServer()).put('/branding/theme').set('Authorization', `Bearer ${adminToken}`).send({ primaryColor: '#0f766e', secondaryColor: '#334155' }).expect(200);
    await request(app.getHttpServer()).put('/branding/assets').set('Authorization', `Bearer ${adminToken}`).send({ appTitle: 'Mercy Clinical Enterprise' }).expect(200);

    const pubBrand = await request(app.getHttpServer()).get('/branding/public').expect(200);
    expect(pubBrand.body.data.assets.appTitle).toBe('Mercy Clinical Enterprise');
    expect(pubBrand.body.data.theme.primaryColor).toBe('#0f766e');

    await request(app.getHttpServer()).put('/branding/assets').set('Authorization', `Bearer ${adminToken}`).send({ appTitle: 'Elovira Clinic Management' }).expect(200);
    await request(app.getHttpServer()).put('/branding/theme').set('Authorization', `Bearer ${adminToken}`).send({ primaryColor: '#2563eb', secondaryColor: '#475569' }).expect(200);

    await request(app.getHttpServer())
      .post('/localization/translations')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ namespace: 'clinical', key: 'triage_ready', values: { 'en-US': 'Ready for {dept}', 'es-ES': 'Listo para {dept}' } })
      .expect(201);

    const translated = await request(app.getHttpServer())
      .get(`/localization/translate?namespace=clinical&key=triage_ready&locale=es-ES&params=${encodeURIComponent(JSON.stringify({ dept: 'Cardiologia' }))}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(translated.body.data.text).toBe('Listo para Cardiologia');

    const cfRes = await request(app.getHttpServer())
      .post('/metadata/custom-fields')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        entityType: 'Patient',
        fieldName: `badge_${Date.now().toString().slice(-4)}`,
        label: 'Donor Card Code',
        fieldType: 'text',
        isRequired: true,
        validationRegex: '^DC-\\d{4}$',
      })
      .expect(201);
    const cfId = cfRes.body.data.id as string;
    const cfKey = cfRes.body.data.fieldName as string;

    await request(app.getHttpServer())
      .put(`/metadata/custom-fields/values/Patient/${patientId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ [cfKey]: 'DC-4092' })
      .expect(200);

    const badVal = await request(app.getHttpServer())
      .post('/metadata/custom-fields/validate')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ entityType: 'Patient', data: { [cfKey]: 'INVALID' } })
      .expect(201);
    expect(badVal.body.data.isValid).toBe(false);

    await request(app.getHttpServer()).delete(`/metadata/custom-fields/${cfId}`).set('Authorization', `Bearer ${adminToken}`).expect(200);
  });

  it('executes Clinical Assessments (MEWS + addenda), Diabetes Care, Live CDS Insights & Medical Camps', async () => {
    const assmRes = await request(app.getHttpServer())
      .post('/clinic/assessments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        patientId,
        practitionerId: doctorId,
        chiefComplaint: 'Severe dyspnea and fever',
        treatmentPlan: 'Sepsis screen & bedside telemetry',
        vitals: { systolicBp: 78, heartRate: 132, respiratoryRate: 24, temperatureC: 39.2, consciousnessLevel: 'VOICE' },
        isLocked: true,
      })
      .expect(201);
    const assessmentId = assmRes.body.data.id as string;
    expect(assmRes.body.data.mews_score).toBeGreaterThanOrEqual(8);
    expect(assmRes.body.data.acuity_level).toBe('RESUSCITATION_1');

    await request(app.getHttpServer())
      .post(`/clinic/assessments/${assessmentId}/amendments`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ practitionerId: doctorId, amendmentReason: 'Lab addendum', addendumText: 'Lactate elevated at 3.4 mmol/L' })
      .expect(201);

    await request(app.getHttpServer())
      .post('/clinic/diabetes/profiles')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ patientId, attendingDiabetologistId: doctorId, diabetesType: 'TYPE_2', currentRegimen: 'Metformin + Basal Insulin' })
      .expect(201);

    const logRes = await request(app.getHttpServer())
      .post('/clinic/diabetes/logs')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ patientId, readingType: 'FASTING', glucoseValueMgDl: 48 })
      .expect(201);
    expect(logRes.body.data.flag).toBe('HYPOGLYCEMIC');

    const evalRes = await request(app.getHttpServer()).post('/clinic/insights/evaluate').set('Authorization', `Bearer ${adminToken}`).send({}).expect(201);
    const patientInsights = (evalRes.body.data as Array<{ id: string; patient_id: string }>).filter((i) => i.patient_id === patientId);
    expect(patientInsights.length).toBeGreaterThanOrEqual(2);

    const ackRes = await request(app.getHttpServer())
      .patch(`/clinic/insights/${patientInsights[0].id}/acknowledge`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'ACKNOWLEDGED', overrideReason: 'Reviewed with attending physician' })
      .expect(200);
    expect(ackRes.body.data.status).toBe('ACKNOWLEDGED');

    const campRes = await request(app.getHttpServer())
      .post('/clinic/camps')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Outreach Screening Drive',
        campType: 'GENERAL_SCREENING',
        venueAddress: 'North Ward Community Center',
        targetVillageOrWard: 'North Ward',
        latitude: 28.6139,
        longitude: 77.209,
        geofenceRadiusMeters: 500,
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 3600_000).toISOString(),
        leadPhysicianId: doctorId,
        targetBeneficiaries: 50,
      })
      .expect(201);
    const campId = campRes.body.data.id as string;

    const scrRes = await request(app.getHttpServer())
      .post(`/clinic/camps/${campId}/screenings`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        beneficiaryName: 'Sita Devi',
        ageYears: 54,
        gender: 'FEMALE',
        phoneContact: '+1555000123',
        villageOrDistrict: 'North Ward',
        chiefComplaints: 'Blurred vision',
        vitals: { bp: '140/90' },
        screeningOutcome: 'REFERRED_OPD',
        referralUrgency: 'URGENT',
        screenedByPhysicianId: doctorId,
        latitude: 28.614,
        longitude: 77.2091,
      })
      .expect(201);
    expect(scrRes.body.data.geofenceStatus.withinPerimeter).toBe(true);

    const campsList = await request(app.getHttpServer()).get('/clinic/camps').set('Authorization', `Bearer ${adminToken}`).expect(200);
    const updatedCamp = (campsList.body.data as Array<{ id: string; actual_beneficiaries_screened: number }>).find((c) => c.id === campId);
    expect(updatedCamp?.actual_beneficiaries_screened).toBe(1);

    const metricsRes = await request(app.getHttpServer()).get('/health/metrics').expect(200);
    expect(metricsRes.text).toContain('elovira_db_up 1');
  });
});
