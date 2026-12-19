/**
 * @fileoverview Document Generation, Printing, Export & Ledger Module (Module 25)
 * @module modules/documents/documents.module
 */

import { Global, Module } from '@nestjs/common';
import { BrandingModule } from '../branding/branding.module';
import { LocalizationModule } from '../localization/localization.module';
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
import { LedgerController } from './ledger/ledger.controller';
import { LedgerService } from './ledger/ledger.service';
import { DocumentTypeRegistryService } from './registry/document-type-registry.service';
import { DocumentBrandingService } from './services/document-branding.service';
import { DocumentExportJobsService } from './services/document-export-jobs.service';
import { DocumentTemplatesService } from './services/document-templates.service';

@Global()
@Module({
  imports: [BrandingModule, LocalizationModule],
  controllers: [DocumentsController, DocumentBrandingController, DocumentExportsController, LedgerController],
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
    LedgerService,
  ],
  exports: [
    DocumentsService,
    DocumentTemplatesService,
    DocumentBrandingService,
    DocumentExportJobsService,
    DocumentTypeRegistryService,
    PaperSizeService,
    TemplateCompilerService,
    LayoutComposerService,
    PdfGeneratorService,
    ExcelExporterService,
    CsvExporterService,
    LedgerService,
  ],
})
export class DocumentsModule {}
