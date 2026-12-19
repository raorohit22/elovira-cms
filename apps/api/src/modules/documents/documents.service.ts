/**
 * @fileoverview Core Centralized Document Orchestration Service (Module 25)
 * @module modules/documents/documents.service
 * @description
 * Unified platform entry point coordinating template management, safe AST compilation,
 * localization/RTL context enrichment, clinic branding, paged HTML preview composition,
 * PDF rendering, and audit telemetry while remaining 100% compatible with legacy callers.
 */

import { Injectable, Logger, NotFoundException, Optional } from '@nestjs/common';
import type {
  DocumentBrandingProfileDto,
  DocumentEngineSettingsDto,
  DocumentTemplateDto,
  FooterPlacementMode,
  HeaderPlacementMode,
  PaperConfig,
  RenderDocumentRequestDto,
  RenderedDocumentPreviewDto,
  WatermarkMode,
} from '@elovira/contracts';
import { RequestContext } from '../../common/context/request-context';
import { AuditService } from '../audit/audit.service';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { LocalizationService } from '../localization/localization.service';
import { DocumentTemplateRecord, RenderedDocumentResult } from './documents.types';
import { CreateTemplateDto } from './dtos/create-template.dto';
import { PaperSizeService } from './engine/paper-size.service';
import { TemplateCompilerService } from './engine/template-compiler.service';
import { LayoutComposerService } from './engine/layout-composer.service';
import { PdfKitPdfAdapter } from './engine/pdfkit-pdf.adapter';
import { PlaywrightPdfAdapter } from './engine/playwright-pdf.adapter';
import { PdfGeneratorService } from './engine/pdf-generator.service';
import { DocumentTypeRegistryService } from './registry/document-type-registry.service';
import { DocumentBrandingService } from './services/document-branding.service';
import { DocumentTemplatesService } from './services/document-templates.service';
import { DocumentExportJobsService } from './services/document-export-jobs.service';
import { recordDocumentAudit } from './services/document-audit.helper';

@Injectable()
export class DocumentsService {
  private readonly logger = new Logger(DocumentsService.name);
  private readonly paperSize: PaperSizeService;
  private readonly compiler: TemplateCompilerService;
  private readonly composer: LayoutComposerService;
  private readonly registry: DocumentTypeRegistryService;
  private readonly templatesService: DocumentTemplatesService;
  private readonly brandingService: DocumentBrandingService;
  private readonly pdfGenerator: PdfGeneratorService;

  constructor(
    @Optional() private readonly dbService?: DatabaseService,
    @Optional() paperSizeArg?: PaperSizeService,
    @Optional() compilerArg?: TemplateCompilerService,
    @Optional() composerArg?: LayoutComposerService,
    @Optional() registryArg?: DocumentTypeRegistryService,
    @Optional() templatesArg?: DocumentTemplatesService,
    @Optional() brandingArg?: DocumentBrandingService,
    @Optional() pdfArg?: PdfGeneratorService,
    @Optional() private readonly exportJobs?: DocumentExportJobsService,
    @Optional() private readonly localizationService?: LocalizationService,
    @Optional() private readonly auditService?: AuditService,
  ) {
    // Allow standalone instantiation in legacy unit specs while reusing singletons in Nest DI
    this.paperSize = paperSizeArg || new PaperSizeService(dbService);
    this.compiler = compilerArg || new TemplateCompilerService();
    this.composer = composerArg || new LayoutComposerService(this.paperSize);
    this.registry = registryArg || new DocumentTypeRegistryService();
    this.templatesService = templatesArg || new DocumentTemplatesService(this.paperSize, this.compiler, this.registry, dbService, auditService);
    this.brandingService = brandingArg || new DocumentBrandingService(dbService, undefined, undefined, auditService);
    this.pdfGenerator = pdfArg || new PdfGeneratorService(this.paperSize, this.composer, new PlaywrightPdfAdapter(), new PdfKitPdfAdapter());
  }

  async createTemplate(tenantId: string, dto: CreateTemplateDto): Promise<DocumentTemplateRecord> {
    const actorId = RequestContext.getUserId() || 'system';
    const saved = await this.templatesService.createOrUpdateTemplate(tenantId, actorId, {
      code: dto.code,
      name: dto.name,
      format: dto.format,
      content: dto.content,
      headerTemplate: dto.headerTemplate,
      footerTemplate: dto.footerTemplate,
      documentType: dto.documentType,
      category: dto.category,
      description: dto.description,
      customCss: dto.customCss,
      paperPresetId: dto.paperPresetId,
      paperConfig: dto.paperConfig,
      blocksSchema: dto.blocksSchema,
      watermarkText: dto.watermarkText,
      localeCode: dto.localeCode,
      status: dto.status,
      isDefault: dto.isDefault,
      changeSummary: dto.changeSummary,
    });
    return this.toLegacyRecord(saved);
  }

  async listTemplates(tenantId: string): Promise<DocumentTemplateRecord[]> {
    const list = await this.templatesService.listTemplates(tenantId);
    return list.map((t) => this.toLegacyRecord(t));
  }

  async renderDocument(
    tenantId: string,
    templateCode: string,
    context: Record<string, unknown>,
  ): Promise<RenderedDocumentResult> {
    const tpl = await this.templatesService.resolveTemplate(tenantId, {
      templateCode: templateCode.toUpperCase(),
    }).catch(() => null);
    if (!tpl || tpl.code !== templateCode.toUpperCase()) {
      throw new NotFoundException(`Document template '${templateCode.toUpperCase()}' not found for tenant '${tenantId}'`);
    }

    const locale = await this.resolveLocaleInfo(tenantId, tpl.localeCode);
    const compileOpts = {
      escapeHtmlOutput: tpl.format === 'html',
      localeCode: locale.localeCode,
      currencyCode: locale.currencyCode,
      timezone: locale.timezone,
    };

    const parts: string[] = [];
    if (tpl.headerTemplate) parts.push(this.compiler.compileAndRender(tpl.headerTemplate, context, compileOpts));
    parts.push(this.compiler.compileAndRender(tpl.content, context, compileOpts));
    if (tpl.footerTemplate) parts.push(this.compiler.compileAndRender(tpl.footerTemplate, context, compileOpts));

    return {
      templateCode: tpl.code,
      format: tpl.format,
      content: parts.join('\n'),
      renderedAt: new Date(),
    };
  }

  private resolveRenderAppearance(
    dto: RenderDocumentRequestDto,
    tpl: DocumentTemplateDto,
    settings: DocumentEngineSettingsDto,
    branding: DocumentBrandingProfileDto,
  ): {
    paperConfig: PaperConfig;
    headerPlacement: HeaderPlacementMode;
    footerPlacement: FooterPlacementMode;
    watermarkMode: WatermarkMode;
    watermarkText?: string;
    watermarkImageDataUrl?: string;
    watermarkOpacity: number;
    brandingOverride: DocumentBrandingProfileDto;
  } {
    const requestedPreset = dto.paperConfig?.presetCode;
    const presetBase =
      requestedPreset && requestedPreset !== 'CUSTOM' && requestedPreset !== tpl.paperConfig?.presetCode
        ? this.paperSize.getDefaultPaperConfig(requestedPreset)
        : tpl.paperConfig;

    const mergedInput: Partial<PaperConfig> = {
      ...presetBase,
      ...(dto.paperConfig || {}),
      marginsMm: {
        ...presetBase.marginsMm,
        ...(dto.paperConfig?.marginsMm || {}),
      },
    };

    const mergedPaper = this.paperSize.normalizeAndValidate(mergedInput, settings.defaultPaperPreset);
    const brandingOverride = dto.context?.clinicName
      ? { ...branding, clinicName: String(dto.context.clinicName) }
      : branding;

    const headerPlacement: HeaderPlacementMode =
      dto.headerPlacement ?? settings.defaultHeaderPlacement ?? 'every_page';
    const footerPlacement: FooterPlacementMode =
      dto.footerPlacement ?? settings.defaultFooterPlacement ?? 'every_page';

    let watermarkMode: WatermarkMode = 'none';
    if (dto.watermarkMode) {
      watermarkMode = dto.watermarkMode;
    } else if (dto.watermarkText?.trim() || tpl.watermarkText?.trim()) {
      watermarkMode = 'text';
    } else if (tpl.status === 'draft' && branding.showWatermarkOnDraft) {
      watermarkMode = 'text';
    } else if (branding.watermarkMode && branding.watermarkMode !== 'none') {
      watermarkMode = branding.watermarkMode;
    }

    const watermarkText =
      dto.watermarkText ??
      tpl.watermarkText ??
      (tpl.status === 'draft' && branding.showWatermarkOnDraft ? 'DRAFT' : branding.watermarkText);

    let rawImage: string | undefined;
    if (watermarkMode === 'clinic_logo') {
      rawImage = dto.watermarkImageDataUrl || brandingOverride.logoDataUrl;
    } else if (watermarkMode === 'image') {
      rawImage = dto.watermarkImageDataUrl || brandingOverride.watermarkImageDataUrl || brandingOverride.logoDataUrl;
    }
    const watermarkImageDataUrl = rawImage
      ? this.brandingService.sanitizeMediaDataUrl(rawImage)
      : undefined;

    const watermarkOpacity = Math.min(
      0.5,
      Math.max(0.04, Number(dto.watermarkOpacity ?? brandingOverride.watermarkOpacity ?? 0.12)),
    );

    return {
      paperConfig: mergedPaper.config,
      headerPlacement,
      footerPlacement,
      watermarkMode,
      watermarkText,
      watermarkImageDataUrl,
      watermarkOpacity,
      brandingOverride,
    };
  }

  async renderPreview(
    tenantId: string,
    dto: RenderDocumentRequestDto,
    actorId = 'system',
  ): Promise<RenderedDocumentPreviewDto> {
    const tpl = await this.templatesService.resolveTemplate(tenantId, {
      templateCode: dto.templateCode,
      documentType: dto.documentType,
    });
    const settings = await this.brandingService.getEngineSettings(tenantId);
    const branding = await this.brandingService.getBrandingProfile(tenantId);
    const locale = await this.resolveLocaleInfo(tenantId, dto.localeCode || tpl.localeCode);
    const context = this.enrichContext(dto.context || {}, branding, tpl.documentType);

    const compileOpts = {
      escapeHtmlOutput: tpl.format === 'html',
      localeCode: locale.localeCode,
      currencyCode: locale.currencyCode,
      timezone: locale.timezone,
    };

    const renderedBody = this.compiler.compileAndRender(tpl.content, context, compileOpts);
    const renderedHeader = tpl.headerTemplate ? this.compiler.compileAndRender(tpl.headerTemplate, context, compileOpts) : undefined;
    const renderedFooter = tpl.footerTemplate ? this.compiler.compileAndRender(tpl.footerTemplate, context, compileOpts) : undefined;

    const appearance = this.resolveRenderAppearance(dto, tpl, settings, branding);
    const docObj = context.document as Record<string, unknown> | undefined;
    const title = String(docObj?.title || tpl.name);
    const qrPayload = this.buildVerificationPayload(tenantId, tpl.documentType, dto.entityId, context);

    const composed = await this.composer.composeDocumentHtml({
      title,
      bodyHtml: renderedBody,
      headerHtml: renderedHeader,
      footerHtml: renderedFooter,
      customCss: tpl.customCss,
      paper: appearance.paperConfig,
      branding: appearance.brandingOverride,
      localeCode: locale.localeCode,
      isRtl: locale.isRtl,
      headerPlacement: appearance.headerPlacement,
      footerPlacement: appearance.footerPlacement,
      watermarkMode: appearance.watermarkMode,
      watermarkText: appearance.watermarkText,
      watermarkImageDataUrl: appearance.watermarkImageDataUrl,
      watermarkOpacity: appearance.watermarkOpacity,
      qrPayload,
      includeHeaderFooter: dto.showHeaderFooter ?? settings.showHeaderFooterByDefault,
      includePageNumbers: settings.includePageNumbers,
      showBackgroundGraphics: dto.showBackgroundGraphics ?? settings.printBackgroundGraphics,
      monochrome: Boolean(dto.monochrome),
      scale: dto.scale ?? settings.defaultPdfScale,
    });

    await this.trackActivityAndAudit(tenantId, actorId, {
      documentType: tpl.documentType,
      templateCode: tpl.code,
      templateVersion: tpl.version,
      action: 'preview',
      format: 'html',
      targetEntityId: dto.entityId,
    });

    return {
      documentType: tpl.documentType,
      templateCode: tpl.code,
      templateVersion: tpl.version,
      format: tpl.format,
      html: composed.html,
      rawContent: renderedBody,
      paperConfig: composed.metrics.config,
      localeCode: locale.localeCode,
      isRtl: locale.isRtl,
      title,
      renderedAt: new Date().toISOString(),
      warnings: [],
    };
  }

  async renderPdfDocument(
    tenantId: string,
    dto: RenderDocumentRequestDto,
    actorId = 'system',
  ): Promise<{ buffer: Buffer; filename: string; documentType: string; templateCode: string }> {
    const tpl = await this.templatesService.resolveTemplate(tenantId, {
      templateCode: dto.templateCode,
      documentType: dto.documentType,
    });
    const preview = await this.renderPreview(tenantId, dto, actorId);
    const settings = await this.brandingService.getEngineSettings(tenantId);
    const branding = await this.brandingService.getBrandingProfile(tenantId);
    const appearance = this.resolveRenderAppearance(dto, tpl, settings, branding);
    const context = this.enrichContext(dto.context || {}, appearance.brandingOverride, preview.documentType);
    const qrPayload = this.buildVerificationPayload(tenantId, preview.documentType, dto.entityId, context);

    const generated = await this.pdfGenerator.generatePdf({
      title: preview.title,
      htmlBody: preview.rawContent,
      fullHtml: preview.html,
      paper: preview.paperConfig,
      branding: appearance.brandingOverride,
      localeCode: preview.localeCode,
      isRtl: preview.isRtl,
      headerPlacement: appearance.headerPlacement,
      footerPlacement: appearance.footerPlacement,
      watermarkMode: appearance.watermarkMode,
      watermarkText: appearance.watermarkText,
      watermarkImageDataUrl: appearance.watermarkImageDataUrl,
      watermarkOpacity: appearance.watermarkOpacity,
      qrPayload,
      includeHeaderFooter: dto.showHeaderFooter ?? settings.showHeaderFooterByDefault,
      includePageNumbers: settings.includePageNumbers,
      showBackgroundGraphics: dto.showBackgroundGraphics ?? settings.printBackgroundGraphics,
      monochrome: Boolean(dto.monochrome),
      scale: dto.scale ?? settings.defaultPdfScale,
      enginePreference: settings.pdfEnginePreference,
    });

    const filename = `elovira-${preview.documentType}-${dto.entityId || new Date().toISOString().slice(0, 10)}.pdf`;
    await this.trackActivityAndAudit(tenantId, actorId, {
      documentType: preview.documentType,
      templateCode: preview.templateCode,
      templateVersion: preview.templateVersion,
      action: 'pdf',
      format: 'pdf',
      targetEntityId: dto.entityId,
      fileName: filename,
      sizeBytes: generated.buffer.length,
    });

    return { buffer: generated.buffer, filename, documentType: preview.documentType, templateCode: preview.templateCode };
  }

  private enrichContext(
    raw: Record<string, unknown>,
    branding: DocumentBrandingProfileDto,
    documentType: string,
  ): Record<string, unknown> {
    const existingDoc = (raw.document as Record<string, unknown>) || {};
    const existingClinic = (raw.clinic as Record<string, unknown>) || {};
    return {
      ...raw,
      clinic: {
        name: raw.clinicName || branding.clinicName,
        address: branding.addressLines.join(', '),
        phone: branding.phone,
        email: branding.email,
        taxId: branding.taxId,
        ...existingClinic,
      },
      document: {
        date: new Date().toISOString(),
        type: documentType,
        ...existingDoc,
      },
    };
  }

  private buildVerificationPayload(
    tenantId: string,
    documentType: string,
    entityId: string | undefined,
    context: Record<string, unknown>,
  ): string | undefined {
    const ref = entityId || context.invoiceNumber || context.prescriptionNumber || context.orderNumber || context.tokenNumber;
    if (!ref) return undefined;
    return `ELOVIRA|${tenantId}|${documentType}|${String(ref)}`;
  }

  private async resolveLocaleInfo(
    tenantId: string,
    preferredLocale?: string,
  ): Promise<{ localeCode: string; isRtl: boolean; currencyCode: string; timezone: string }> {
    if (!this.localizationService) {
      return { localeCode: preferredLocale || 'en-US', isRtl: false, currencyCode: 'USD', timezone: 'UTC' };
    }
    try {
      const [settings, locales] = await Promise.all([
        this.localizationService.getSettings(tenantId),
        this.localizationService.listLocales(tenantId),
      ]);
      const targetCode = preferredLocale || settings.activeLocale || 'en-US';
      const matched = locales.find((l) => l.code === targetCode) || locales.find((l) => l.isDefault);
      return {
        localeCode: targetCode,
        isRtl: matched?.isRtl ?? false,
        currencyCode: matched?.currencyCode || settings.defaultCurrency || 'USD',
        timezone: settings.timezone || 'UTC',
      };
    } catch {
      return { localeCode: preferredLocale || 'en-US', isRtl: false, currencyCode: 'USD', timezone: 'UTC' };
    }
  }

  private async trackActivityAndAudit(
    tenantId: string,
    actorId: string,
    info: {
      documentType: string;
      templateCode: string;
      templateVersion: number;
      action: 'preview' | 'pdf';
      format: 'html' | 'pdf';
      targetEntityId?: string;
      fileName?: string;
      sizeBytes?: number;
    },
  ): Promise<void> {
    if (this.exportJobs) {
      await this.exportJobs.recordActivityEvent({
        tenantId,
        actorId,
        documentType: info.documentType,
        templateCode: info.templateCode,
        templateVersion: info.templateVersion,
        action: info.action,
        format: info.format,
        targetEntityId: info.targetEntityId,
        rowCount: 1,
        status: 'completed',
        fileName: info.fileName,
        mimeType: info.format === 'pdf' ? 'application/pdf' : 'text/html',
        sizeBytes: info.sizeBytes || 0,
        completedAt: new Date().toISOString(),
      }).catch((err) => this.logger.warn(`Activity tracking skipped: ${(err as Error).message}`));
    }
    await recordDocumentAudit(this.auditService, {
      tenantId,
      actorId,
      action: info.action === 'pdf' ? 'DOCUMENT_PDF_DOWNLOADED' : 'DOCUMENT_RENDERED',
      documentType: info.documentType,
      resourceId: info.targetEntityId || info.templateCode,
      format: info.format,
      templateCode: info.templateCode,
    });
  }

  private toLegacyRecord(t: DocumentTemplateDto): DocumentTemplateRecord {
    return {
      id: t.id,
      code: t.code,
      name: t.name,
      format: t.format,
      content: t.content,
      headerTemplate: t.headerTemplate,
      footerTemplate: t.footerTemplate,
      tenantId: t.tenantId,
      createdAt: new Date(t.createdAt),
      updatedAt: new Date(t.updatedAt),
    };
  }
}
