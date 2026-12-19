/**
 * @fileoverview Centralized PDF Generation Engine Orchestrator
 * @module modules/documents/engine/pdf-generator.service
 * @description
 * Orchestrates HTML-to-PDF conversion via Playwright/Chromium (when available) or
 * structured PDFKit fallback, applies pdf-lib post-processing (metadata, watermarks,
 * page numbers, batch merging), and guarantees selectable text PDFs across all paper sizes.
 */

import { Injectable, Logger } from '@nestjs/common';
import type {
  DocumentBrandingProfileDto,
  FooterPlacementMode,
  HeaderPlacementMode,
  PaperConfig,
  WatermarkMode,
} from '@elovira/contracts';
import { EffectivePaperMetrics, PaperSizeService } from './paper-size.service';
import { LayoutComposerService } from './layout-composer.service';
import { PlaywrightPdfAdapter } from './playwright-pdf.adapter';
import { PdfKitPdfAdapter, StructuredPdfTable } from './pdfkit-pdf.adapter';
import { mergePdfBuffers, postProcessPdfBuffer } from './pdf-lib-processor.helper';

export interface GeneratePdfRequest {
  title: string;
  subtitle?: string;
  htmlBody?: string;
  fullHtml?: string;
  headerHtml?: string;
  footerHtml?: string;
  customCss?: string;
  table?: StructuredPdfTable;
  keyValues?: Array<{ label: string; value: string }>;
  notes?: string;
  paper?: Partial<PaperConfig>;
  branding?: Partial<DocumentBrandingProfileDto>;
  localeCode?: string;
  isRtl?: boolean;
  headerPlacement?: HeaderPlacementMode;
  footerPlacement?: FooterPlacementMode;
  watermarkMode?: WatermarkMode;
  watermarkText?: string;
  watermarkImageDataUrl?: string;
  watermarkOpacity?: number;
  qrPayload?: string;
  includeHeaderFooter?: boolean;
  includePageNumbers?: boolean;
  showBackgroundGraphics?: boolean;
  monochrome?: boolean;
  scale?: number;
  enginePreference?: 'auto' | 'playwright' | 'pdfkit';
}

export interface GeneratedPdfResult {
  buffer: Buffer;
  engineUsed: 'playwright' | 'pdfkit';
  metrics: EffectivePaperMetrics;
}

@Injectable()
export class PdfGeneratorService {
  private readonly logger = new Logger(PdfGeneratorService.name);

  constructor(
    private readonly paperSizeService: PaperSizeService,
    private readonly layoutComposer: LayoutComposerService,
    private readonly playwrightAdapter: PlaywrightPdfAdapter,
    private readonly pdfkitAdapter: PdfKitPdfAdapter,
  ) {}

  async generatePdf(req: GeneratePdfRequest): Promise<GeneratedPdfResult> {
    const metrics = this.paperSizeService.normalizeAndValidate(req.paper);
    const preference = req.enginePreference || 'auto';

    let composedHtml = req.fullHtml;
    if (!composedHtml) {
      const composed = await this.layoutComposer.composeDocumentHtml({
        title: req.title,
        bodyHtml: req.htmlBody || '',
        headerHtml: req.headerHtml,
        footerHtml: req.footerHtml,
        customCss: req.customCss,
        paper: metrics.config,
        branding: req.branding,
        localeCode: req.localeCode,
        isRtl: req.isRtl,
        headerPlacement: req.headerPlacement,
        footerPlacement: req.footerPlacement,
        watermarkMode: req.watermarkMode,
        watermarkText: req.watermarkText,
        watermarkImageDataUrl: req.watermarkImageDataUrl,
        watermarkOpacity: req.watermarkOpacity,
        qrPayload: req.qrPayload,
        includeHeaderFooter: req.includeHeaderFooter,
        includePageNumbers: req.includePageNumbers,
        showBackgroundGraphics: req.showBackgroundGraphics,
        monochrome: req.monochrome,
        scale: req.scale,
      });
      composedHtml = composed.html;
    }

    let rawPdf: Buffer | null = null;
    let engineUsed: 'playwright' | 'pdfkit' = 'pdfkit';

    if (preference !== 'pdfkit') {
      rawPdf = await this.playwrightAdapter
        .renderHtmlToPdf({
          html: composedHtml,
          metrics,
          showHeaderFooter: req.includeHeaderFooter ?? true,
          showBackgroundGraphics: req.showBackgroundGraphics ?? true,
          headerHtml: req.headerHtml,
          footerHtml: req.footerHtml,
        })
        .catch((err) => {
          this.logger.warn(`[PdfGeneratorService] Playwright render fell back to PDFKit: ${(err as Error).message}`);
          return null;
        });

      if (rawPdf) {
        engineUsed = 'playwright';
      }
    }

    if (!rawPdf) {
      rawPdf = await this.pdfkitAdapter.renderPdf({
        title: req.title,
        subtitle: req.subtitle,
        metrics,
        branding: req.branding,
        htmlContent: req.htmlBody || composedHtml,
        table: req.table,
        keyValues: req.keyValues,
        notes: req.notes,
        qrPayload: req.qrPayload,
        includeHeaderFooter: req.includeHeaderFooter,
        headerPlacement: req.headerPlacement,
        footerPlacement: req.footerPlacement,
      });
      engineUsed = 'pdfkit';
    }

    const watermarkMode = req.watermarkMode;
    const postProcessWatermarkText =
      engineUsed === 'pdfkit' && watermarkMode !== 'none'
        ? (req.watermarkText || (watermarkMode === 'clinic_logo' && !req.watermarkImageDataUrl ? req.branding?.clinicName : undefined))
        : undefined;
    const postProcessWatermarkImage =
      engineUsed === 'pdfkit' && (watermarkMode === 'clinic_logo' || watermarkMode === 'image')
        ? req.watermarkImageDataUrl
        : undefined;

    const finalBuffer = await postProcessPdfBuffer(rawPdf, {
      title: req.title,
      author: req.branding?.clinicName || 'Elovira CMS',
      subject: req.subtitle || req.title,
      // Playwright already renders HTML watermarks natively when used; page numbers still stamp cleanly when requested.
      watermarkText: postProcessWatermarkText,
      watermarkImageDataUrl: postProcessWatermarkImage,
      watermarkOpacity: req.watermarkOpacity,
      stampPageNumbers: req.includePageNumbers ?? !metrics.config.isThermal,
    });

    return { buffer: finalBuffer, engineUsed, metrics };
  }

  async mergePdfs(buffers: ReadonlyArray<Buffer>): Promise<Buffer> {
    return mergePdfBuffers(buffers);
  }
}
