/**
 * @fileoverview Reusable Document Branding & Engine Settings Service
 * @module modules/documents/services/document-branding.service
 */

import { BadRequestException, Injectable, Logger, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import type {
  DocumentBrandingProfileDto,
  DocumentEngineSettingsDto,
} from '@elovira/contracts';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { BrandingService } from '../../branding/branding.service';
import { SettingsService } from '../../settings/settings.service';
import { AuditService } from '../../audit/audit.service';

export const ENGINE_SETTINGS_KEY = 'documents.engine_settings';

export const DEFAULT_DOCUMENT_ENGINE_SETTINGS: DocumentEngineSettingsDto = {
  defaultPaperPreset: 'A4',
  defaultOrientation: 'portrait',
  defaultDisplayUnit: 'mm',
  printBackgroundGraphics: true,
  showHeaderFooterByDefault: true,
  defaultHeaderPlacement: 'every_page',
  defaultFooterPlacement: 'every_page',
  defaultPdfScale: 1,
  pdfEnginePreference: 'auto',
  embedFontsInPdf: true,
  includePageNumbers: true,
  csvDefaultDelimiter: ',',
  csvIncludeBom: true,
  csvDateFormat: 'yyyy-mm-dd',
  xlsxFreezeHeaderRow: true,
  xlsxIncludeAutoFilter: true,
  xlsxIncludeSummaryRow: true,
  artifactRetentionHours: 72,
  asyncExportRowThreshold: 2500,
};

@Injectable()
export class DocumentBrandingService {
  private readonly logger = new Logger(DocumentBrandingService.name);
  private readonly brandingCache = new Map<string, DocumentBrandingProfileDto>();

  constructor(
    @Optional() private readonly dbService?: DatabaseService,
    @Optional() private readonly brandingService?: BrandingService,
    @Optional() private readonly settingsService?: SettingsService,
    @Optional() private readonly auditService?: AuditService,
  ) {}

  sanitizeMediaDataUrl(raw?: string): string | undefined {
    if (!raw || !raw.trim()) return undefined;
    const trimmed = raw.trim();
    // Cap inline data URLs at ~4 MB binary (~5.5M base64 chars) so DB rows remain bounded under the 15 MB HTTP limit
    const MAX_MEDIA_DATA_URL_LENGTH = 5_500_000;
    if (trimmed.length > MAX_MEDIA_DATA_URL_LENGTH) {
      throw new BadRequestException('Uploaded image exceeds the maximum supported size (4 MB)');
    }
    if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-zA-Z0-9+/=]+$/.test(trimmed)) {
      return trimmed;
    }
    if (trimmed.startsWith('/files/') || /^https?:\/\//i.test(trimmed)) {
      return trimmed;
    }
    throw new BadRequestException('Invalid media image reference (only PNG/JPEG/WEBP data URLs or safe URLs allowed)');
  }

  async getBrandingProfile(tenantId: string, branchId = ''): Promise<DocumentBrandingProfileDto> {
    const cacheKey = `${tenantId}:${branchId}`;
    const cached = this.brandingCache.get(cacheKey);
    if (cached) return cached;

    if (this.dbService?.getPool?.()) {
      try {
        const res = await this.dbService.query<Record<string, unknown>>(
          `SELECT * FROM document_branding_profiles
           WHERE tenant_id = $1 AND branch_id IN ($2, '')
           ORDER BY CASE WHEN branch_id = $2 THEN 0 ELSE 1 END
           LIMIT 1`,
          [tenantId, branchId],
          tenantId,
        );
        if (res.rows[0]) {
          const mapped = this.mapRow(res.rows[0]);
          this.brandingCache.set(cacheKey, mapped);
          return mapped;
        }
      } catch (err) {
        this.logger.warn(`[DocumentBrandingService] DB read error: ${(err as Error).message}`);
      }
    }

    const coreBrand = this.brandingService ? await this.brandingService.getBranding(tenantId).catch(() => null) : null;
    const invSettings = this.settingsService
      ? ((await this.settingsService.getSetting('app.invoice_settings', tenantId).catch(() => null)) as Record<string, unknown> | null)
      : null;
    const signatures = this.settingsService
      ? ((await this.settingsService.getSetting('app.signatures', tenantId).catch(() => null)) as Array<{ name?: string; image?: string; isDefault?: boolean }> | null)
      : null;
    const defaultSig = Array.isArray(signatures) ? signatures.find((s) => s.isDefault) || signatures[0] : undefined;

    const fallback: DocumentBrandingProfileDto = {
      id: `docbrand_${tenantId}_${branchId || 'root'}`,
      tenantId,
      branchId,
      clinicName: coreBrand?.assets?.appTitle || 'Elovira Clinical Management System',
      tagline: 'Enterprise Outpatient & Diagnostic Care',
      addressLines: [],
      phone: '',
      email: '',
      website: '',
      registrationNumber: '',
      taxId: '',
      logoDataUrl: coreBrand?.assets?.logoUrl || undefined,
      primaryColor: coreBrand?.theme?.primaryColor || '#1d4ed8',
      accentColor: coreBrand?.theme?.secondaryColor || '#0f172a',
      headerLayout: 'split',
      footerLayout: 'standard',
      footerLegalText: String(invSettings?.invoiceTerms || coreBrand?.assets?.copyrightNotice || 'Generated by Elovira Clinic Management System'),
      signatureLabel: defaultSig?.name || 'Authorized Signatory',
      signatureDataUrl: defaultSig?.image || undefined,
      stampDataUrl: undefined,
      showQrCode: true,
      showWatermarkOnDraft: true,
      watermarkMode: 'none',
      watermarkText: '',
      watermarkImageDataUrl: undefined,
      watermarkOpacity: 0.12,
      updatedAt: new Date().toISOString(),
    };
    this.brandingCache.set(cacheKey, fallback);
    return fallback;
  }

  async upsertBrandingProfile(
    tenantId: string,
    actorId: string,
    patch: Partial<DocumentBrandingProfileDto>,
  ): Promise<DocumentBrandingProfileDto> {
    const branchId = String(patch.branchId ?? '');
    const current = await this.getBrandingProfile(tenantId, branchId);

    const next: DocumentBrandingProfileDto = {
      ...current,
      ...patch,
      id: current.id || `docbrand_${crypto.randomBytes(8).toString('hex')}`,
      tenantId,
      branchId,
      logoDataUrl: patch.logoDataUrl !== undefined ? this.sanitizeMediaDataUrl(patch.logoDataUrl) : current.logoDataUrl,
      signatureDataUrl: patch.signatureDataUrl !== undefined ? this.sanitizeMediaDataUrl(patch.signatureDataUrl) : current.signatureDataUrl,
      stampDataUrl: patch.stampDataUrl !== undefined ? this.sanitizeMediaDataUrl(patch.stampDataUrl) : current.stampDataUrl,
      watermarkImageDataUrl:
        patch.watermarkImageDataUrl !== undefined
          ? this.sanitizeMediaDataUrl(patch.watermarkImageDataUrl)
          : current.watermarkImageDataUrl,
      watermarkOpacity:
        patch.watermarkOpacity !== undefined
          ? Math.min(0.5, Math.max(0.04, Number(patch.watermarkOpacity) || 0.12))
          : (current.watermarkOpacity ?? 0.12),
      addressLines: Array.isArray(patch.addressLines) ? patch.addressLines.map((l) => String(l).trim()).filter(Boolean) : current.addressLines,
      updatedAt: new Date().toISOString(),
    };

    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        `INSERT INTO document_branding_profiles
           (id, tenant_id, branch_id, clinic_name, tagline, address_lines, phone, email, website,
            registration_number, tax_id, logo_file_id, logo_data_url, primary_color, accent_color,
            header_layout, footer_layout, footer_legal_text, signature_label, signature_data_url,
            stamp_data_url, show_qr_code, show_watermark_on_draft, watermark_mode, watermark_text,
            watermark_image_data_url, watermark_opacity, updated_by, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,CURRENT_TIMESTAMP)
         ON CONFLICT (tenant_id, branch_id) DO UPDATE SET
           clinic_name = EXCLUDED.clinic_name, tagline = EXCLUDED.tagline,
           address_lines = EXCLUDED.address_lines, phone = EXCLUDED.phone, email = EXCLUDED.email,
           website = EXCLUDED.website, registration_number = EXCLUDED.registration_number,
           tax_id = EXCLUDED.tax_id, logo_file_id = EXCLUDED.logo_file_id, logo_data_url = EXCLUDED.logo_data_url,
           primary_color = EXCLUDED.primary_color, accent_color = EXCLUDED.accent_color,
           header_layout = EXCLUDED.header_layout, footer_layout = EXCLUDED.footer_layout,
           footer_legal_text = EXCLUDED.footer_legal_text, signature_label = EXCLUDED.signature_label,
           signature_data_url = EXCLUDED.signature_data_url, stamp_data_url = EXCLUDED.stamp_data_url,
           show_qr_code = EXCLUDED.show_qr_code, show_watermark_on_draft = EXCLUDED.show_watermark_on_draft,
           watermark_mode = EXCLUDED.watermark_mode, watermark_text = EXCLUDED.watermark_text,
           watermark_image_data_url = EXCLUDED.watermark_image_data_url, watermark_opacity = EXCLUDED.watermark_opacity,
           updated_by = EXCLUDED.updated_by, updated_at = CURRENT_TIMESTAMP`,
        [
          next.id,
          tenantId,
          branchId,
          next.clinicName,
          next.tagline,
          JSON.stringify(next.addressLines),
          next.phone,
          next.email,
          next.website,
          next.registrationNumber,
          next.taxId,
          next.logoFileId || null,
          next.logoDataUrl || null,
          next.primaryColor,
          next.accentColor,
          next.headerLayout,
          next.footerLayout,
          next.footerLegalText,
          next.signatureLabel,
          next.signatureDataUrl || null,
          next.stampDataUrl || null,
          next.showQrCode,
          next.showWatermarkOnDraft,
          next.watermarkMode || 'none',
          next.watermarkText || null,
          next.watermarkImageDataUrl || null,
          next.watermarkOpacity ?? 0.12,
          actorId,
        ],
        tenantId,
      );
    }

    this.invalidateCache(tenantId);
    this.brandingCache.set(`${tenantId}:${branchId}`, next);

    if (this.auditService) {
      await this.auditService.log({
        actorId,
        action: 'DOCUMENT_BRANDING_UPDATED',
        resource: 'document_branding_profiles',
        resourceId: next.id,
        details: { branchId, clinicName: next.clinicName, headerLayout: next.headerLayout },
        explicitTenantId: tenantId,
      });
    }

    return next;
  }

  async getEngineSettings(tenantId: string): Promise<DocumentEngineSettingsDto> {
    if (!this.settingsService) return { ...DEFAULT_DOCUMENT_ENGINE_SETTINGS };
    const stored = await this.settingsService.getSetting(ENGINE_SETTINGS_KEY, tenantId).catch(() => null);
    if (!stored || typeof stored !== 'object') {
      return { ...DEFAULT_DOCUMENT_ENGINE_SETTINGS };
    }
    return {
      ...DEFAULT_DOCUMENT_ENGINE_SETTINGS,
      ...(stored as Partial<DocumentEngineSettingsDto>),
    };
  }

  async updateEngineSettings(
    tenantId: string,
    actorId: string,
    patch: Partial<DocumentEngineSettingsDto>,
  ): Promise<DocumentEngineSettingsDto> {
    const current = await this.getEngineSettings(tenantId);
    const next: DocumentEngineSettingsDto = { ...current, ...patch };
    if (next.defaultPdfScale < 0.5 || next.defaultPdfScale > 2) {
      throw new BadRequestException('PDF scale must be between 0.5 and 2.0');
    }
    if (next.artifactRetentionHours < 1 || next.artifactRetentionHours > 720) {
      throw new BadRequestException('Artifact retention hours must be between 1 and 720');
    }
    if (this.settingsService) {
      await this.settingsService.setSetting(tenantId, ENGINE_SETTINGS_KEY, next, false, 'Centralized document, print & export defaults');
    }
    if (this.auditService) {
      await this.auditService.log({
        actorId,
        action: 'DOCUMENT_SETTINGS_UPDATED',
        resource: 'document_engine_settings',
        details: { changedKeys: Object.keys(patch) },
        explicitTenantId: tenantId,
      });
    }
    return next;
  }

  invalidateCache(tenantId: string): void {
    for (const key of this.brandingCache.keys()) {
      if (key.startsWith(`${tenantId}:`)) this.brandingCache.delete(key);
    }
  }

  private mapRow(r: Record<string, unknown>): DocumentBrandingProfileDto {
    const rawAddr = r.address_lines;
    const addressLines = Array.isArray(rawAddr)
      ? rawAddr.map(String)
      : typeof rawAddr === 'string'
        ? (JSON.parse(rawAddr) as string[])
        : [];
    return {
      id: String(r.id),
      tenantId: String(r.tenant_id),
      branchId: String(r.branch_id ?? ''),
      clinicName: String(r.clinic_name || 'Elovira Clinic'),
      tagline: String(r.tagline || ''),
      addressLines,
      phone: String(r.phone || ''),
      email: String(r.email || ''),
      website: String(r.website || ''),
      registrationNumber: String(r.registration_number || ''),
      taxId: String(r.tax_id || ''),
      logoFileId: r.logo_file_id ? String(r.logo_file_id) : undefined,
      logoDataUrl: r.logo_data_url ? String(r.logo_data_url) : undefined,
      primaryColor: String(r.primary_color || '#1d4ed8'),
      accentColor: String(r.accent_color || '#0f172a'),
      headerLayout: (String(r.header_layout || 'split') as DocumentBrandingProfileDto['headerLayout']),
      footerLayout: (String(r.footer_layout || 'standard') as DocumentBrandingProfileDto['footerLayout']),
      footerLegalText: String(r.footer_legal_text || ''),
      signatureLabel: String(r.signature_label || 'Authorized Signatory'),
      signatureDataUrl: r.signature_data_url ? String(r.signature_data_url) : undefined,
      stampDataUrl: r.stamp_data_url ? String(r.stamp_data_url) : undefined,
      showQrCode: Boolean(r.show_qr_code ?? true),
      showWatermarkOnDraft: Boolean(r.show_watermark_on_draft ?? true),
      watermarkMode: (String(r.watermark_mode || 'none') as DocumentBrandingProfileDto['watermarkMode']),
      watermarkText: r.watermark_text ? String(r.watermark_text) : undefined,
      watermarkImageDataUrl: r.watermark_image_data_url ? String(r.watermark_image_data_url) : undefined,
      watermarkOpacity: r.watermark_opacity !== undefined && r.watermark_opacity !== null ? Number(r.watermark_opacity) : 0.12,
      updatedAt: r.updated_at ? new Date(String(r.updated_at)).toISOString() : new Date().toISOString(),
    };
  }
}
