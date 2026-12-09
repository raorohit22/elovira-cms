/**
 * @fileoverview Phase 3 Billing, GST Tax, General Ledger, Service Packages & Exports E2E Suite
 * @module test/phase3-billing-gst-packages-exports.e2e-spec
 */

import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { createValidationPipe } from '../src/common/pipes/validation.pipe';

const parseBinary = (res: request.Response, cb: (err: Error | null, body: Buffer) => void) => {
  const chunks: Buffer[] = [];
  res.on('data', (chunk: Buffer) => chunks.push(chunk));
  res.on('end', () => cb(null, Buffer.concat(chunks)));
  res.on('error', (err) => cb(err, Buffer.alloc(0)));
};

describe('Phase 3: Billing, Regional GST, Accounting GL, Packages & Report Exports E2E', () => {
  let app: INestApplication;
  let adminToken: string;
  let patientId = '';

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
    const patRes = await request(app.getHttpServer())
      .post('/clinic/patients')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        firstName: 'Billing',
        lastName: `Patient${uniq}`,
        dateOfBirth: '1988-03-14',
        gender: 'FEMALE',
        phone: `+15559${uniq}`,
        city: 'Bengaluru',
      })
      .expect(201);
    patientId = patRes.body.data.id as string;
  }, 45000);

  afterAll(async () => {
    if (patientId && adminToken) {
      await request(app.getHttpServer())
        .delete(`/clinic/patients/${patientId}`)
        .set('Authorization', `Bearer ${adminToken}`);
    }
    if (app) await app.close();
  });

  it('supports Regional Tax Rule CRUD and calculates statutory + custom HSN GST', async () => {
    const hsn = `9993${Date.now().toString().slice(-2)}`;
    const createRule = await request(app.getHttpServer())
      .post('/regional/tax-rules')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        ruleName: 'Custom Diagnostics GST',
        countryCode: 'IN',
        taxType: 'GST_CGST',
        rate: 0.12,
        isInterState: false,
        hsnSacCode: hsn,
      })
      .expect(201);

    const ruleId = createRule.body.data.id as string;
    await request(app.getHttpServer())
      .patch(`/regional/tax-rules/${ruleId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ rate: 0.05 })
      .expect(200);

    const customCalc = await request(app.getHttpServer())
      .post('/regional/calculate-tax')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ countryCode: 'IN', subtotal: 1000, fromState: 'KA', toState: 'KA', hsnSacCode: hsn })
      .expect(201);
    expect(customCalc.body.data.totalTax).toBe(50);

    const intraCalc = await request(app.getHttpServer())
      .post('/regional/calculate-tax')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ countryCode: 'IN', subtotal: 1000, fromState: 'KA', toState: 'KA' })
      .expect(201);
    expect(intraCalc.body.data.totalTax).toBe(180);
    expect(intraCalc.body.data.taxLines.map((l: { taxType: string }) => l.taxType)).toEqual([
      'GST_CGST',
      'GST_SGST',
    ]);

    const interCalc = await request(app.getHttpServer())
      .post('/regional/calculate-tax')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ countryCode: 'IN', subtotal: 1000, fromState: 'KA', toState: 'MH' })
      .expect(201);
    expect(interCalc.body.data.totalTax).toBe(180);
    expect(interCalc.body.data.isInterState).toBe(true);
    expect(interCalc.body.data.taxLines[0].taxType).toBe('GST_IGST');

    await request(app.getHttpServer())
      .delete(`/regional/tax-rules/${ruleId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
  });

  it('creates GST invoice, auto-posts balanced GL entries, settles payment, and streams PDF receipt', async () => {
    const invRes = await request(app.getHttpServer())
      .post('/clinic/invoices')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        patientId,
        countryCode: 'IN',
        fromState: 'KA',
        toState: 'KA',
        items: [
          {
            itemType: 'CONSULTATION',
            itemCode: 'CONS-E2E',
            description: 'Specialist Consultation',
            quantity: 1,
            unitPrice: 1000,
          },
        ],
      })
      .expect(201);

    const inv = invRes.body.data;
    expect(inv.taxAmount).toBe(180);
    expect(inv.totalAmount).toBe(1180);

    const detailRes = await request(app.getHttpServer())
      .get(`/clinic/invoices/${inv.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(detailRes.body.data.invoiceNumber).toBe(inv.invoiceNumber);

    await request(app.getHttpServer())
      .post(`/clinic/invoices/${inv.id}/payments`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ amount: 1180, paymentMethod: 'UPI', transactionReference: `UPI-${Date.now()}` })
      .expect(201);

    const settledRes = await request(app.getHttpServer())
      .get(`/clinic/invoices/${inv.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(settledRes.body.data.status).toBe('PAID');
    expect(settledRes.body.data.balanceAmount).toBe(0);

    const fyRes = await request(app.getHttpServer())
      .get('/accounting/fiscal-years')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    const fyId = fyRes.body.data[0].id as string;

    const tbRes = await request(app.getHttpServer())
      .get(`/accounting/reports/trial-balance?fiscalYearId=${fyId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(tbRes.body.data.isBalanced).toBe(true);
    expect(tbRes.body.data.totalDebits).toBeGreaterThanOrEqual(1180);
    expect(tbRes.body.data.totalDebits).toBe(tbRes.body.data.totalCredits);

    const pdfRes = await request(app.getHttpServer())
      .get(`/clinic/invoices/${inv.id}/pdf`)
      .set('Authorization', `Bearer ${adminToken}`)
      .buffer(true)
      .parse(parseBinary as never)
      .expect(200);
    expect((pdfRes.body as Buffer).subarray(0, 5).toString('utf8')).toBe('%PDF-');
  });

  it('supports Services, Expenses, Service Packages enrollment + redemption, and CSV/XLSX/PDF report exports', async () => {
    const svcRes = await request(app.getHttpServer())
      .post('/clinic/services')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Cardiac Screening Panel', category: 'Cardiology', price: 220 })
      .expect(201);
    const svcId = svcRes.body.data.id as string;
    await request(app.getHttpServer())
      .patch(`/clinic/services/${svcId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ price: 240 })
      .expect(200);
    await request(app.getHttpServer())
      .delete(`/clinic/services/${svcId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    const expRes = await request(app.getHttpServer())
      .post('/clinic/expenses')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ purpose: 'Sterilization Reagents', category: 'Clinical Supplies', claimantName: 'Admin', totalAmount: 350 })
      .expect(201);
    const expId = expRes.body.data.id as string;
    await request(app.getHttpServer())
      .patch(`/clinic/expenses/${expId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Approved' })
      .expect(200);
    await request(app.getHttpServer())
      .delete(`/clinic/expenses/${expId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    const pkgRes = await request(app.getHttpServer())
      .post('/clinic/packages')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: `Executive Wellness ${Date.now().toString().slice(-4)}`,
        category: 'Preventive Care',
        specialty: 'General Medicine',
        basePrice: 600,
        packagePrice: 500,
        taxRate: 18,
        inclusions: [{ itemType: 'CONSULTATION', itemCode: 'CONS-WELL', itemName: 'Physician Review', quantity: 2 }],
      })
      .expect(201);
    const pkgId = pkgRes.body.data.id as string;

    const enrollRes = await request(app.getHttpServer())
      .post(`/clinic/packages/${pkgId}/enroll`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ patientId })
      .expect(201);
    const enrollmentId = enrollRes.body.data.id as string;
    expect(enrollmentId).toBeTruthy();
    expect(enrollRes.body.data.invoiceId).toBeTruthy();

    const redeemRes = await request(app.getHttpServer())
      .post(`/clinic/packages/enrollments/${enrollmentId}/redeem`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ itemCode: 'CONS-WELL', quantity: 2 })
      .expect(201);
    expect(redeemRes.body.data.status).toBe('COMPLETED');

    await request(app.getHttpServer())
      .post(`/clinic/packages/enrollments/${enrollmentId}/redeem`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ itemCode: 'CONS-WELL', quantity: 1 })
      .expect(400);

    const csvRes = await request(app.getHttpServer())
      .get('/clinic/reports/export?type=profit-loss&format=csv&year=2026')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(csvRes.text).toContain('Line Item,Section,Amount');
    expect(csvRes.text).toContain('Net Income');

    const xlsxRes = await request(app.getHttpServer())
      .get('/clinic/reports/export?type=trial-balance&format=xlsx&year=2026')
      .set('Authorization', `Bearer ${adminToken}`)
      .buffer(true)
      .parse(parseBinary as never)
      .expect(200);
    expect((xlsxRes.body as Buffer).subarray(0, 2).toString('utf8')).toBe('PK');

    const pdfExpRes = await request(app.getHttpServer())
      .get('/clinic/reports/export?type=income&format=pdf&year=2026')
      .set('Authorization', `Bearer ${adminToken}`)
      .buffer(true)
      .parse(parseBinary as never)
      .expect(200);
    expect((pdfExpRes.body as Buffer).subarray(0, 5).toString('utf8')).toBe('%PDF-');
  });
});
