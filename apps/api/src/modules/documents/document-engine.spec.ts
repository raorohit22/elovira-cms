import { BadRequestException } from '@nestjs/common';
import { PDFDocument } from 'pdf-lib';
import { PaperSizeService } from './engine/paper-size.service';
import { TemplateCompilerService } from './engine/template-compiler.service';
import { LayoutComposerService } from './engine/layout-composer.service';
import { PdfKitPdfAdapter } from './engine/pdfkit-pdf.adapter';
import { PlaywrightPdfAdapter } from './engine/playwright-pdf.adapter';
import { PdfGeneratorService } from './engine/pdf-generator.service';
import { ExcelExporterService } from './engine/excel-exporter.service';
import { CsvExporterService } from './engine/csv-exporter.service';
import { DocumentTypeRegistryService } from './registry/document-type-registry.service';
import { DocumentBrandingService } from './services/document-branding.service';
import { DocumentTemplatesService } from './services/document-templates.service';
import { DocumentExportJobsService } from './services/document-export-jobs.service';
import * as ExcelJS from 'exceljs';

describe('Enterprise Document, Paper, Template, PDF, Excel & CSV Engine', () => {
  const paperService = new PaperSizeService();
  const compiler = new TemplateCompilerService();
  const composer = new LayoutComposerService(paperService);
  const registry = new DocumentTypeRegistryService();
  const excelExporter = new ExcelExporterService();
  const csvExporter = new CsvExporterService();
  const pdfGenerator = new PdfGeneratorService(
    paperService,
    composer,
    new PlaywrightPdfAdapter(),
    new PdfKitPdfAdapter(),
  );

  describe('PaperSizeService conversions & bounds validation', () => {
    it('converts between mm, cm, inches, points, and CSS pixels accurately', () => {
      expect(paperService.toMm(21, 'cm')).toBe(210);
      expect(paperService.toMm(8.5, 'in')).toBe(215.9);
      expect(paperService.fromMm(297, 'cm')).toBe(29.7);
      expect(paperService.mmToPoints(210)).toBeCloseTo(595.28, 1);
      expect(paperService.mmToPoints(297)).toBeCloseTo(841.89, 1);
    });

    it('supports landscape rotation and rejects margins exceeding printable bounds', () => {
      const a4Landscape = paperService.normalizeAndValidate({ presetCode: 'A4', orientation: 'landscape' });
      expect(a4Landscape.widthMm).toBe(297);
      expect(a4Landscape.heightMm).toBe(210);

      expect(() =>
        paperService.normalizeAndValidate({
          presetCode: 'CUSTOM',
          widthMm: 50,
          heightMm: 50,
          marginsMm: { top: 25, bottom: 25, left: 10, right: 10 },
        }),
      ).toThrow(BadRequestException);
    });

    it('lists standard presets including A0-A6, Letter, Legal, Tabloid, 58mm/80mm thermal & labels', async () => {
      const presets = await paperService.listPresets('tenant_a');
      const codes = presets.map((p) => p.code);
      expect(codes).toEqual(expect.arrayContaining(['A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'LETTER', 'LEGAL', 'TABLOID', 'THERMAL_58MM', 'THERMAL_80MM', 'ID_CARD_CR80']));
    });
  });

  describe('TemplateCompilerService AST safety, conditionals & escaping', () => {
    it('escapes untrusted HTML inputs while supporting nested paths, conditionals, loops & currency formatting', () => {
      const html = compiler.compileAndRender(
        '<div>{{patient.name}} {{#if discount}}(Disc: {{formatCurrency discount}}){{/if}}<ul>{{#each items}}<li>{{@index}}. {{title}}</li>{{else}}<li>Empty</li>{{/each}}</ul></div>',
        {
          patient: { name: '<script>alert(1)</script>Alice' },
          discount: 15.5,
          items: [{ title: 'Consultation & Lab' }],
        },
      );

      expect(html).not.toContain('<script>');
      expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;Alice');
      expect(html).toContain('Disc: $15.50');
      expect(html).toContain('<li>1. Consultation &amp; Lab</li>');
    });

    it('rejects templates with dangerous inline scripts or handlers during static validation', () => {
      const res = compiler.validate('<img src="x" onerror="alert(1)" />');
      expect(res.valid).toBe(false);
      expect(res.errors.length).toBeGreaterThan(0);
    });
  });

  describe('PdfGeneratorService geometry, page counts & thermal/landscape fidelity', () => {
    beforeAll(() => {
      process.env.ELOVIRA_DISABLE_CHROMIUM_PDF = 'true';
    });
    afterAll(() => {
      delete process.env.ELOVIRA_DISABLE_CHROMIUM_PDF;
    });

    it.each([
      { label: 'A4 Portrait', preset: 'A4', orientation: 'portrait' as const, expectedW: 595.28, expectedH: 841.89 },
      { label: 'A5 Portrait', preset: 'A5', orientation: 'portrait' as const, expectedW: 419.53, expectedH: 595.28 },
      { label: 'A4 Landscape', preset: 'A4', orientation: 'landscape' as const, expectedW: 841.89, expectedH: 595.28 },
      { label: 'Thermal 80mm', preset: 'THERMAL_80MM', orientation: 'portrait' as const, expectedW: 226.77, expectedH: 737.01 },
    ])('renders valid selectable PDF matching exact dimensions for $label', async ({ preset, orientation, expectedW, expectedH }) => {
      const res = await pdfGenerator.generatePdf({
        title: `Test ${preset}`,
        htmlBody: '<p>Clinic Patient Receipt — Test UTF-8 Item</p>',
        paper: { presetCode: preset, orientation },
        branding: { clinicName: 'Elovira Specialty Clinic', showQrCode: true },
        qrPayload: 'ELOVIRA|SYSTEM|TEST|001',
        watermarkText: 'COPY',
      });

      expect(res.buffer.slice(0, 4).toString('utf8')).toBe('%PDF');
      const loaded = await PDFDocument.load(res.buffer);
      expect(loaded.getPageCount()).toBeGreaterThanOrEqual(1);
      const size = loaded.getPage(0).getSize();
      expect(size.width).toBeCloseTo(expectedW, 0);
      expect(size.height).toBeCloseTo(expectedH, 0);
    });

    it('paginates multi-page tables without row loss or artificial 200-row truncation', async () => {
      const rows = Array.from({ length: 240 }, (_, i) => [`ROW-${i + 1}`, `Patient ${i + 1}`, `$${(i + 1) * 10}.00`]);
      const res = await pdfGenerator.generatePdf({
        title: 'Large Operational Ledger',
        table: { headers: ['Code', 'Patient', 'Amount'], rows },
        paper: { presetCode: 'A4', orientation: 'landscape' },
        includePageNumbers: true,
      });

      const loaded = await PDFDocument.load(res.buffer);
      expect(loaded.getPageCount()).toBeGreaterThanOrEqual(6);
    });
  });

  describe('CsvExporterService & ExcelExporterService formatting and injection defense', () => {
    it('neutralizes CSV formula injection, escapes quotes/commas/delimiters, and prepends BOM', () => {
      const buf = csvExporter.generateCsvBuffer(
        [
          { key: 'name', header: 'Patient Name', type: 'text' },
          { key: 'notes', header: 'Notes', type: 'text' },
          { key: 'amount', header: 'Amount', type: 'currency' },
        ],
        [
          { name: '=cmd|"/C calc"!A0', notes: 'Line, with "quotes"', amount: 120.5 },
          { name: '+1234', notes: '@SUM(A1:A2)', amount: 50 },
        ],
        { includeBom: true, delimiter: ',' },
      );

      const text = buf.toString('utf8');
      expect(text.startsWith('\uFEFF')).toBe(true);
      expect(text).toContain("'=cmd");
      expect(text).toContain("'+1234");
      expect(text).toContain("'@SUM(A1:A2)");
      expect(text).toContain('"Line, with ""quotes"""');
      expect(text).toContain('120.50');
    });

    it('produces styled multi-worksheet Excel workbook with frozen headers, autoFilter & SUM totals', async () => {
      const buf = await excelExporter.generateWorkbook(
        [
          {
            name: 'Revenue',
            title: 'Monthly Revenue',
            columns: [
              { key: 'invoice', header: 'Invoice #', type: 'text', width: 18 },
              { key: 'total', header: 'Total', type: 'currency', width: 16, aggregate: 'sum' },
            ],
            rows: [
              { invoice: 'INV-100', total: 200 },
              { invoice: '=HYPERLINK("bad")', total: 350 },
            ],
          },
        ],
        { freezeHeader: true, autoFilter: true, includeSummaryRow: true, additionalSheets: true },
      );

      const wb = new ExcelJS.Workbook();
      await wb.xlsx.load(buf as unknown as ExcelJS.Buffer);
      expect(wb.worksheets.length).toBe(2);
      const sheet = wb.getWorksheet('Revenue')!;
      expect(sheet.autoFilter).toBeDefined();
      expect(sheet.views[0]?.state).toBe('frozen');
      expect(String(sheet.getRow(4).getCell(1).value)).toMatch(/^'=HYPERLINK/);
      expect((sheet.getRow(5).getCell(2).value as { formula?: string })?.formula).toBe('SUM(B3:B4)');
    });
  });

  describe('DocumentTemplatesService & DocumentExportJobsService RBAC', () => {
    it('enforces tenant isolation, versioning, rollback & permission authorization', async () => {
      const templates = new DocumentTemplatesService(paperService, compiler, registry);
      const created = await templates.createOrUpdateTemplate('tenant_1', 'usr_admin', {
        code: 'CUSTOM_SLIP',
        name: 'Slip v1',
        documentType: 'patient_visit_summary',
        content: '<p>{{patient.name}}</p>',
      });
      expect(created.version).toBe(1);

      const updated = await templates.createOrUpdateTemplate('tenant_1', 'usr_admin', {
        code: 'CUSTOM_SLIP',
        name: 'Slip v2',
        documentType: 'patient_visit_summary',
        content: '<p>Updated: {{patient.name}}</p>',
      }, created.id);
      expect(updated.version).toBe(2);

      const versions = await templates.listVersions('tenant_1', created.id);
      expect(versions.length).toBe(2);

      const rolledBack = await templates.rollbackVersion('tenant_1', 'usr_admin', created.id, 1);
      expect(rolledBack.version).toBe(3);
      expect(rolledBack.content).toBe('<p>{{patient.name}}</p>');

      const branding = new DocumentBrandingService();
      const jobs = new DocumentExportJobsService(excelExporter, csvExporter, pdfGenerator, paperService, registry, branding);

      expect(() =>
        jobs.assertDocumentTypeAuthorized(
          { id: 'u1', email: 'pat@elovira.dev', tenantId: 'tenant_1', roles: ['role_patient'], permissions: ['own:appointments:read'], isSuperAdmin: false },
          'trial_balance_report',
        ),
      ).toThrow();
    });

    it('normalizes offset display timezones like (+5:30) GMT without crashing formatDate and formats layouts/watermarks', async () => {
      const rendered = compiler.compileAndRender(
        '<p>Rx Date: {{formatDate document.date}}</p>',
        { document: { date: '2026-12-19T09:50:00.000Z' } },
        { escapeHtmlOutput: true, localeCode: 'en-US', timezone: '(+5:30) GMT' },
      );
      expect(rendered).toContain('Dec 19, 2026');

      const composedEvery = await composer.composeDocumentHtml({
        title: 'Patient Visit Summary',
        bodyHtml: '<p>Encounter summary</p>',
        paper: { ...paperService.getDefaultPaperConfig('A4'), marginsMm: { top: 20, bottom: 25, left: 15, right: 15 } },
        branding: { clinicName: 'Elovira Clinic', logoDataUrl: 'data:image/png;base64,iVBORw0KGgo=' },
        headerPlacement: 'every_page',
        footerPlacement: 'every_page',
        watermarkMode: 'clinic_logo',
        watermarkOpacity: 0.15,
      });
      expect(composedEvery.html).toContain('margin: 0 !important');
      expect(composedEvery.html).toContain('padding: 20mm 15mm 25mm 15mm');
      expect(composedEvery.html).toContain('padding: 0 15mm 0 15mm !important');
      expect(composedEvery.html).toContain('bottom: 25mm; left: 15mm; right: 15mm; width: auto');
      expect(composedEvery.html).toContain('<thead class="elovira-shell-thead">');
      expect(composedEvery.html).toContain('<tfoot class="elovira-shell-tfoot">');
      expect(composedEvery.html).toContain('class="elovira-footer-fixed"');
      expect(composedEvery.html).toContain('class="elovira-watermark-img"');
      expect(composedEvery.html).toContain('opacity:0.15');

      const composedOnce = await composer.composeDocumentHtml({
        title: 'Patient Visit Summary',
        bodyHtml: '<p>Encounter summary</p>',
        paper: { ...paperService.getDefaultPaperConfig('A4'), marginsMm: { top: 18, bottom: 22, left: 14, right: 14 } },
        branding: { clinicName: 'Elovira Clinic' },
        headerPlacement: 'first_page',
        footerPlacement: 'last_page',
        watermarkMode: 'text',
        watermarkText: 'CONFIDENTIAL',
      });
      expect(composedOnce.html).toContain('class="elovira-shell-thead elovira-print-only-group"');
      expect(composedOnce.html).toContain('class="elovira-margin-top-spacer"');
      expect(composedOnce.html).toContain('class="elovira-margin-bottom-spacer"');
      expect(composedOnce.html).toContain('height: 18mm');
      expect(composedOnce.html).toContain('height: 22mm');
      expect(composedOnce.html).not.toContain('class="elovira-footer-fixed"');
      expect(composedOnce.html).toContain('CONFIDENTIAL');
    });

    it('resolves A5 preset dimensions accurately and embeds clinic logo PNG watermarks into PDFKit PDFs', async () => {
      // Valid 1x1 transparent PNG
      const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
      const pdfRes = await pdfGenerator.generatePdf({
        title: 'Prescription RX-001',
        htmlBody: '<p>Tab Paracetamol 500mg</p>',
        paper: { presetCode: 'A5' },
        branding: { clinicName: 'Elovira Clinic', logoDataUrl: tinyPng, signatureLabel: 'Dr. Smith' },
        headerPlacement: 'first_page',
        footerPlacement: 'last_page',
        watermarkMode: 'clinic_logo',
        watermarkImageDataUrl: tinyPng,
        watermarkOpacity: 0.14,
        enginePreference: 'pdfkit',
      });

      expect(pdfRes.engineUsed).toBe('pdfkit');
      expect(pdfRes.buffer.slice(0, 4).toString('utf8')).toBe('%PDF');
      const doc = await PDFDocument.load(pdfRes.buffer);
      expect(doc.getPage(0).getSize().width).toBeCloseTo(419.53, 1);
      expect(doc.getPage(0).getSize().height).toBeCloseTo(595.28, 1);
    });
  });
});
