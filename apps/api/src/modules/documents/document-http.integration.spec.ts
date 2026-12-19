/**
 * @fileoverview HTTP Integration Tests for Enterprise Document Body Limits & Branding DTO Validation
 * @module modules/documents/document-http.integration.spec
 */

import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { NextFunction, Request, Response } from 'express';
import * as request from 'supertest';
import { RequestContext } from '../../common/context/request-context';
import { RequestContextMiddleware } from '../../common/context/request-context.middleware';
import { GlobalExceptionFilter } from '../../common/exceptions/global-exception.filter';
import { TransformResponseInterceptor } from '../../common/interceptors/transform-response.interceptor';
import { createValidationPipe } from '../../common/pipes/validation.pipe';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import { AuditService } from '../audit/audit.service';
import { DocumentsController } from './documents.controller';
import { DocumentBrandingController } from './controllers/document-branding.controller';
import { DocumentExportsController } from './controllers/document-exports.controller';
import { DocumentsService } from './documents.service';
import { CsvExporterService } from './engine/csv-exporter.service';
import { ExcelExporterService } from './engine/excel-exporter.service';
import { LayoutComposerService } from './engine/layout-composer.service';
import { PaperSizeService } from './engine/paper-size.service';
import { PdfGeneratorService } from './engine/pdf-generator.service';
import { PdfKitPdfAdapter } from './engine/pdfkit-pdf.adapter';
import { PlaywrightPdfAdapter } from './engine/playwright-pdf.adapter';
import { TemplateCompilerService } from './engine/template-compiler.service';
import { DocumentTypeRegistryService } from './registry/document-type-registry.service';
import { DocumentBrandingService } from './services/document-branding.service';
import { DocumentExportJobsService } from './services/document-export-jobs.service';
import { DocumentTemplatesService } from './services/document-templates.service';

describe('Documents HTTP Pipeline (Body Limits, Branding Upload & Preview)', () => {
  jest.setTimeout(30000);
  let app: NestExpressApplication;

  const mockAdminUser: AuthenticatedUser = {
    id: 'usr_superadmin_system',
    email: 'admin@elovira.dev',
    tenantId: 'system',
    roles: ['role_superadmin'],
    permissions: ['*'],
    isSuperAdmin: true,
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [DocumentsController, DocumentBrandingController, DocumentExportsController],
      providers: [
        DocumentsService,
        DocumentTemplatesService,
        DocumentBrandingService,
        DocumentExportJobsService,
        DocumentTypeRegistryService,
        PaperSizeService,
        TemplateCompilerService,
        LayoutComposerService,
        PlaywrightPdfAdapter,
        PdfKitPdfAdapter,
        PdfGeneratorService,
        ExcelExporterService,
        CsvExporterService,
        { provide: AuditService, useValue: { log: jest.fn().mockResolvedValue(undefined) } },
        { provide: APP_FILTER, useClass: GlobalExceptionFilter },
        { provide: APP_INTERCEPTOR, useClass: TransformResponseInterceptor },
      ],
    }).compile();

    app = moduleRef.createNestApplication<NestExpressApplication>();
    app.useBodyParser('json', { limit: '15mb' });
    app.useBodyParser('urlencoded', { limit: '15mb', extended: true });
    app.useGlobalPipes(createValidationPipe());

    app.use((req: Request, res: Response, next: NextFunction) => {
      new RequestContextMiddleware().use(req, res, () => {
        (req as Request & { user?: AuthenticatedUser }).user = mockAdminUser;
        RequestContext.setUser(mockAdminUser);
        RequestContext.setTenantId('system');
        next();
      });
    });

    await app.init();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('accepts PUT /documents/branding with >300 KB JPEG data URL and round-tripped metadata fields', async () => {
    // Construct valid base64 JPEG payload exceeding Express default 100 KB body-parser limit
    const largeJpegBase64 = Buffer.alloc(240 * 1024, 0xff).toString('base64');
    const logoDataUrl = `data:image/jpeg;base64,${largeJpegBase64}`;

    const res = await request(app.getHttpServer())
      .put('/documents/branding')
      .send({
        id: 'docbrand_system_root',
        tenantId: 'system',
        branchId: '',
        clinicName: 'Elovira Clinic Management',
        tagline: 'Enterprise Outpatient & Diagnostic Care',
        addressLines: [],
        phone: '',
        email: '',
        website: '',
        registrationNumber: '',
        taxId: '',
        primaryColor: '#2563eb',
        accentColor: '#475569',
        headerLayout: 'split',
        footerLayout: 'standard',
        footerLegalText: 'Invoices are payable within 14 calendar days.',
        signatureLabel: 'Dr. Marcus Smith (CMO)',
        showQrCode: true,
        showWatermarkOnDraft: true,
        watermarkMode: 'clinic_logo',
        watermarkText: '',
        watermarkOpacity: 0.12,
        updatedAt: '2026-12-19T10:26:51.066Z',
        logoDataUrl,
      })
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.clinicName).toBe('Elovira Clinic Management');
    expect(res.body.data.watermarkMode).toBe('clinic_logo');
    expect(res.body.data.logoDataUrl).toBe(logoDataUrl);

    // Verify POST /documents/preview also succeeds when payload exceeds 100 KB and embeds clinic logo watermark
    const previewRes = await request(app.getHttpServer())
      .post('/documents/preview')
      .send({
        documentType: 'clinical_invoice',
        watermarkMode: 'image',
        watermarkImageDataUrl: logoDataUrl,
        watermarkOpacity: 0.12,
        context: {
          patient: { fullName: 'John Carter', mrn: 'MRN-00412' },
          document: { number: 'INV-2026-1042' },
        },
      })
      .expect(201);

    expect(previewRes.body.success).toBe(true);
    expect(previewRes.body.data.html).toContain('data:image/jpeg;base64,');
    expect(previewRes.body.data.html).toContain('Elovira Clinic Management');
  });

  it('rejects oversized >4 MB inline data URLs cleanly with 400 Bad Request', async () => {
    const oversizedBase64 = 'A'.repeat(5_600_000);
    const res = await request(app.getHttpServer())
      .put('/documents/branding')
      .send({
        clinicName: 'Elovira Clinic Management',
        logoDataUrl: `data:image/jpeg;base64,${oversizedBase64}`,
      })
      .expect(400);

    expect(res.body.statusCode).toBe(400);
    expect(String(res.body.message)).toContain('4 MB');
  });

  it('preserves HTTP 413 status and PAYLOAD_TOO_LARGE code in GlobalExceptionFilter for Express PayloadTooLargeError', () => {
    const filter = new GlobalExceptionFilter();
    const jsonMock = jest.fn();
    const statusMock = jest.fn().mockReturnValue({ json: jsonMock });
    const mockHost = {
      switchToHttp: () => ({
        getResponse: () => ({ status: statusMock }),
        getRequest: () => ({ method: 'PUT', url: '/documents/branding', headers: {} }),
      }),
    } as never;

    const expressTooLargeError = Object.assign(new Error('request entity too large'), {
      name: 'PayloadTooLargeError',
      status: 413,
      statusCode: 413,
    });

    filter.catch(expressTooLargeError, mockHost);

    expect(statusMock).toHaveBeenCalledWith(413);
    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 413,
        error: 'Payload Too Large',
        code: 'PAYLOAD_TOO_LARGE',
        message: 'request entity too large',
      }),
    );
  });
});
