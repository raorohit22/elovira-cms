/**
 * @fileoverview Paged Layout & Printable Document Composer
 * @module modules/documents/engine/layout-composer.service
 * @description
 * Combines compiled template bodies, tenant document branding, paper size @page CSS,
 * QR verification codes, digital signature blocks, stamps, watermarks, and RTL/Unicode typography
 * into self-contained HTML ready for preview, browser printing, and Playwright PDF rendering.
 */

import { Injectable, Logger } from '@nestjs/common';
import * as QRCode from 'qrcode';
import type {
  DocumentBrandingProfileDto,
  FooterPlacementMode,
  HeaderPlacementMode,
  PaperConfig,
  WatermarkMode,
} from '@elovira/contracts';
import { EffectivePaperMetrics, PaperSizeService } from './paper-size.service';
import { escapeHtml, sanitizeHtmlFragment } from './template-ast.helper';

export interface ComposeLayoutInput {
  title: string;
  bodyHtml: string;
  headerHtml?: string;
  footerHtml?: string;
  customCss?: string;
  paper: PaperConfig;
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
}

@Injectable()
export class LayoutComposerService {
  private readonly logger = new Logger(LayoutComposerService.name);

  constructor(private readonly paperSizeService: PaperSizeService) {}

  async generateQrDataUrl(payload?: string): Promise<string | undefined> {
    if (!payload || !payload.trim()) return undefined;
    try {
      return await QRCode.toDataURL(payload.trim(), {
        margin: 1,
        width: 112,
        errorCorrectionLevel: 'M',
      });
    } catch (err) {
      this.logger.warn(`[LayoutComposerService] QR generation failed: ${(err as Error).message}`);
      return undefined;
    }
  }

  sanitizeCustomCss(rawCss?: string): string {
    if (!rawCss) return '';
    return rawCss
      .replace(/<\/style/gi, '')
      .replace(/expression\s*\(/gi, '/* blocked */(')
      .replace(/javascript:/gi, '')
      .replace(/@import\s+url\s*\([^)]*\)\s*;?/gi, '');
  }

  private safeMediaSrc(raw?: string): string | undefined {
    if (!raw || !raw.trim()) return undefined;
    const trimmed = raw.trim();
    if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-zA-Z0-9+/=]+$/.test(trimmed)) {
      return trimmed;
    }
    if (/^(\/files\/|https?:\/\/)/i.test(trimmed)) {
      return trimmed;
    }
    return undefined;
  }

  async composeDocumentHtml(input: ComposeLayoutInput): Promise<{ html: string; metrics: EffectivePaperMetrics }> {
    const metrics = this.paperSizeService.normalizeAndValidate(input.paper);
    const qrDataUrl =
      input.branding?.showQrCode !== false && input.qrPayload
        ? await this.generateQrDataUrl(input.qrPayload)
        : undefined;

    const primary = this.safeHexColor(input.branding?.primaryColor, '#1d4ed8');
    const accent = this.safeHexColor(input.branding?.accentColor, '#0f172a');
    const dir = input.isRtl ? 'rtl' : 'ltr';
    const lang = escapeHtml(input.localeCode || 'en-US');
    const safeTitle = escapeHtml(input.title || 'Elovira Document');
    const scale = Math.min(2, Math.max(0.5, Number(input.scale ?? 1)));
    const headerPlacement: HeaderPlacementMode = input.headerPlacement === 'first_page' ? 'first_page' : 'every_page';
    const footerPlacement: FooterPlacementMode = input.footerPlacement === 'last_page' ? 'last_page' : 'every_page';

    const css = this.buildDocumentCss(
      metrics,
      primary,
      accent,
      scale,
      Boolean(input.showBackgroundGraphics ?? true),
      Boolean(input.monochrome),
      this.sanitizeCustomCss(input.customCss),
    );

    const showHeadersAndFooters = input.includeHeaderFooter !== false;
    const headerBlock = showHeadersAndFooters ? this.buildHeaderSection(input, qrDataUrl) : '';
    const signatureBlock = showHeadersAndFooters ? this.buildSignatureSection(input.branding) : '';
    const footerBlock = showHeadersAndFooters ? this.buildFooterBar(input) : '';
    const watermarkBlock = this.buildWatermarkBlock(input);

    // Structural shell enforces @page { margin: 0 } + inner padding/thead/tfoot spacers so browser print ("None" or "Default") keeps exact margins.
    const repeatingThead =
      headerBlock && headerPlacement === 'every_page'
        ? `<thead class="elovira-shell-thead"><tr class="elovira-shell-tr"><th class="elovira-shell-cell elovira-shell-cell-top">${headerBlock}</th></tr></thead>`
        : `<thead class="elovira-shell-thead elovira-print-only-group"><tr class="elovira-shell-tr"><th class="elovira-shell-cell"><div class="elovira-margin-top-spacer" aria-hidden="true"></div></th></tr></thead>`;
    const firstPageHeaderRow =
      headerBlock && headerPlacement === 'first_page'
        ? `<tr class="elovira-shell-tr elovira-shell-row-fit"><td class="elovira-shell-cell">${headerBlock}</td></tr>`
        : '';
    const repeatingTfoot =
      footerBlock && footerPlacement === 'every_page'
        ? `<tfoot class="elovira-shell-tfoot"><tr class="elovira-shell-tr"><td class="elovira-shell-cell elovira-shell-cell-bottom"><div class="elovira-footer-spacer" aria-hidden="true">${footerBlock}</div></td></tr></tfoot>`
        : `<tfoot class="elovira-shell-tfoot"><tr class="elovira-shell-tr"><td class="elovira-shell-cell"><div class="elovira-margin-bottom-spacer" aria-hidden="true"></div></td></tr></tfoot>`;
    const endOfBodyFooterContent =
      footerPlacement === 'last_page'
        ? `${signatureBlock}${footerBlock}`
        : signatureBlock;
    const endOfBodyRow = endOfBodyFooterContent
      ? `<tr class="elovira-shell-tr elovira-shell-row-end"><td class="elovira-shell-cell elovira-shell-cell-end">${endOfBodyFooterContent}</td></tr>`
      : '';
    const fixedEveryPageFooter =
      footerBlock && footerPlacement === 'every_page'
        ? `<div class="elovira-footer-fixed">${footerBlock}</div>`
        : '';

    const html = [
      '<!DOCTYPE html>',
      `<html lang="${lang}" dir="${dir}">`,
      '<head>',
      '<meta charset="utf-8" />',
      `<title>${safeTitle}</title>`,
      `<style>${css}</style>`,
      '</head>',
      `<body>`,
      watermarkBlock,
      `<div class="elovira-page-shell ${metrics.config.isThermal ? 'is-thermal' : 'is-sheet'}">`,
      `<table class="elovira-shell-table" role="presentation">`,
      repeatingThead,
      repeatingTfoot,
      `<tbody class="elovira-shell-tbody">`,
      firstPageHeaderRow,
      `<tr class="elovira-shell-tr elovira-shell-row-body"><td class="elovira-shell-cell elovira-shell-cell-body"><main class="elovira-doc-body">${sanitizeHtmlFragment(input.bodyHtml)}</main></td></tr>`,
      endOfBodyRow,
      `</tbody>`,
      `</table>`,
      fixedEveryPageFooter,
      '</div>',
      '</body>',
      '</html>',
    ].join('\n');

    return { html, metrics };
  }

  private safeHexColor(color: string | undefined, fallback: string): string {
    return color && /^#[0-9a-fA-F]{3,8}$/.test(color.trim()) ? color.trim() : fallback;
  }

  private buildDocumentCss(
    metrics: EffectivePaperMetrics,
    primary: string,
    accent: string,
    scale: number,
    printBackgrounds: boolean,
    monochrome: boolean,
    customCss: string,
  ): string {
    const { marginsMm } = metrics.config;
    const printShellHeight = metrics.config.isThermal ? 'auto' : '99.2vh';
    const monoFilter = monochrome ? ' filter: grayscale(100%);' : '';
    return [
      `@page { size: ${metrics.widthMm}mm ${metrics.heightMm}mm; margin: 0 !important; }`,
      `:root { --doc-primary: ${primary}; --doc-accent: ${accent}; }`,
      `* { box-sizing: border-box; ${printBackgrounds ? '-webkit-print-color-adjust: exact; print-color-adjust: exact;' : ''} }`,
      `html, body { margin: 0 !important; padding: 0 !important; color: #0f172a; background: #ffffff; font-family: "Noto Sans", "Noto Sans Devanagari", "Noto Sans Arabic", "Inter", system-ui, -apple-system, sans-serif; font-size: ${metrics.config.isThermal ? '11px' : '12px'}; line-height: 1.45; }`,
      monochrome ? `.elovira-doc-header, .elovira-doc-body, .elovira-signatures, .elovira-doc-footer, .elovira-watermark-layer {${monoFilter} }` : '',
      `.elovira-page-shell { position: relative; z-index: 1; width: 100%; ${scale !== 1 ? `zoom: ${scale};` : ''} }`,
      `.elovira-page-shell.is-thermal { font-size: 10.5px; }`,
      `@media screen {`,
      `  .elovira-page-shell { min-height: ${metrics.heightMm}mm; padding: ${marginsMm.top}mm ${marginsMm.right}mm ${marginsMm.bottom}mm ${marginsMm.left}mm; display: flex; flex-direction: column; }`,
      `  .elovira-shell-table { display: flex; flex-direction: column; flex: 1 0 auto; width: 100%; min-height: 100%; margin: 0; border-collapse: collapse; }`,
      `  .elovira-shell-thead { display: block; flex-shrink: 0; }`,
      `  .elovira-print-only-group { display: none !important; }`,
      `  .elovira-shell-tfoot { display: none; }`,
      `  .elovira-shell-tbody { display: flex; flex-direction: column; flex: 1 0 auto; width: 100%; }`,
      `  .elovira-shell-tr { display: block; width: 100%; }`,
      `  .elovira-shell-cell { display: block; width: 100%; border: none !important; padding: 0 !important; background: transparent !important; text-align: left; }`,
      `  .elovira-shell-row-body { flex: 1 0 auto; }`,
      `  .elovira-shell-row-end { margin-top: auto; flex-shrink: 0; }`,
      `  .elovira-footer-fixed { margin-top: auto; flex-shrink: 0; width: 100%; }`,
      `}`,
      `@media print {`,
      `  .elovira-page-shell { display: block; padding: 0 ${marginsMm.right}mm 0 ${marginsMm.left}mm !important; min-height: 0 !important; }`,
      `  .elovira-shell-table { display: table; width: 100%; height: ${printShellHeight}; margin: 0; border-collapse: collapse; }`,
      `  .elovira-shell-thead, .elovira-print-only-group { display: table-header-group !important; }`,
      `  .elovira-shell-tfoot { display: table-footer-group !important; }`,
      `  .elovira-shell-tbody { display: table-row-group; }`,
      `  .elovira-shell-tr { display: table-row; break-inside: auto !important; page-break-inside: auto !important; }`,
      `  .elovira-shell-row-fit, .elovira-shell-row-end { height: 1px; }`,
      `  .elovira-shell-cell { display: table-cell; border: none !important; padding: 0 !important; background: transparent !important; text-align: left; vertical-align: top; }`,
      `  .elovira-shell-cell-top { padding-top: ${marginsMm.top}mm !important; }`,
      `  .elovira-shell-cell-bottom { padding-bottom: ${marginsMm.bottom}mm !important; }`,
      `  .elovira-shell-cell-end { vertical-align: bottom; padding-top: 12px !important; }`,
      `  .elovira-margin-top-spacer { height: ${marginsMm.top}mm; width: 100%; }`,
      `  .elovira-margin-bottom-spacer { height: ${marginsMm.bottom}mm; width: 100%; }`,
      `  .elovira-footer-spacer { visibility: hidden; pointer-events: none; }`,
      `  .elovira-footer-fixed { position: fixed; bottom: ${marginsMm.bottom}mm; left: ${marginsMm.left}mm; right: ${marginsMm.right}mm; width: auto; background: #ffffff; z-index: 2; }`,
      `}`,
      `.elovira-doc-header { border-bottom: 2px solid var(--doc-primary); padding-bottom: 10px; margin-bottom: 14px; display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; font-weight: 400; }`,
      `.elovira-doc-header.is-centered { flex-direction: column; align-items: center; text-align: center; }`,
      `.elovira-doc-header.is-compact { padding-bottom: 6px; margin-bottom: 8px; }`,
      `.elovira-brand-title { font-size: ${metrics.config.isThermal ? '14px' : '18px'}; font-weight: 700; color: var(--doc-primary); margin: 0 0 2px 0; }`,
      `.elovira-brand-meta { font-size: 10.5px; color: #475569; margin: 0; line-height: 1.35; }`,
      `.elovira-brand-logo { max-height: ${metrics.config.isThermal ? '34px' : '48px'}; max-width: 140px; object-fit: contain; }`,
      `.elovira-qr-box { text-align: center; } .elovira-qr-box img { width: ${metrics.config.isThermal ? '58px' : '74px'}; height: ${metrics.config.isThermal ? '58px' : '74px'}; border: 1px solid #e2e8f0; border-radius: 4px; padding: 2px; background: #fff; }`,
      `.elovira-doc-body table { width: 100%; border-collapse: collapse; margin: 10px 0; font-size: inherit; }`,
      `.elovira-doc-body thead { display: table-header-group; }`,
      `.elovira-doc-body tr, .no-break { break-inside: avoid; page-break-inside: avoid; }`,
      `.elovira-doc-body th { background: #f1f5f9; color: var(--doc-accent); font-weight: 600; text-align: left; border-bottom: 1.5px solid #cbd5e1; padding: 6px 8px; }`,
      `.elovira-doc-body td { border-bottom: 1px solid #e2e8f0; padding: 6px 8px; vertical-align: top; }`,
      `.text-right { text-align: right; } .badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 10px; font-weight: 600; background: #e0f2fe; color: #0369a1; }`,
      `.elovira-signatures { display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; margin-top: 18px; break-inside: avoid; }`,
      `.elovira-sig-box { min-width: 160px; border-top: 1px solid #94a3b8; padding-top: 6px; font-size: 10.5px; color: #475569; }`,
      `.elovira-sig-img { max-height: 44px; max-width: 150px; object-fit: contain; display: block; margin-bottom: 4px; }`,
      `.elovira-doc-footer { margin-top: 10px; padding-top: 8px; border-top: 1px solid #cbd5e1; font-size: 10px; color: #64748b; display: flex; justify-content: space-between; gap: 12px; background: #ffffff; }`,
      `.elovira-watermark-layer { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; z-index: 0; overflow: hidden; }`,
      `.elovira-watermark-text { transform: rotate(-32deg); font-size: ${metrics.config.isThermal ? '24px' : '54px'}; font-weight: 800; letter-spacing: 6px; color: #475569; white-space: nowrap; text-transform: uppercase; user-select: none; }`,
      `.elovira-watermark-img { max-width: 56%; max-height: 46%; object-fit: contain; user-select: none; }`,
      customCss,
    ].join('\n');
  }

  private buildWatermarkBlock(input: ComposeLayoutInput): string {
    const mode: WatermarkMode =
      input.watermarkMode ??
      (input.watermarkImageDataUrl ? 'image' : input.watermarkText?.trim() ? 'text' : 'none');
    if (mode === 'none') return '';

    const opacity = Math.min(0.5, Math.max(0.04, Number(input.watermarkOpacity ?? 0.12)));

    if (mode === 'clinic_logo' || mode === 'image') {
      const candidateSrc =
        mode === 'clinic_logo'
          ? this.safeMediaSrc(input.watermarkImageDataUrl || input.branding?.logoDataUrl)
          : this.safeMediaSrc(input.watermarkImageDataUrl || input.branding?.watermarkImageDataUrl || input.branding?.logoDataUrl);
      if (candidateSrc) {
        return `<div class="elovira-watermark-layer" aria-hidden="true"><img class="elovira-watermark-img" src="${escapeHtml(candidateSrc)}" alt="" style="opacity:${opacity};" /></div>`;
      }
      const fallbackLabel = (input.watermarkText || input.branding?.clinicName || '').trim();
      if (!fallbackLabel) return '';
      return `<div class="elovira-watermark-layer" aria-hidden="true"><div class="elovira-watermark-text" style="opacity:${opacity};">${escapeHtml(fallbackLabel)}</div></div>`;
    }

    const text = (input.watermarkText || input.branding?.watermarkText || '').trim();
    if (!text) return '';
    return `<div class="elovira-watermark-layer" aria-hidden="true"><div class="elovira-watermark-text" style="opacity:${opacity};">${escapeHtml(text)}</div></div>`;
  }

  private buildHeaderSection(input: ComposeLayoutInput, qrDataUrl?: string): string {
    if (input.headerHtml && input.headerHtml.trim()) {
      return `<header class="elovira-custom-header">${sanitizeHtmlFragment(input.headerHtml)}</header>`;
    }

    const b = input.branding;
    if (!b || !b.clinicName) return '';
    const layoutClass = b.headerLayout === 'centered' ? 'is-centered' : (b.headerLayout === 'compact' ? 'is-compact' : '');
    const safeLogo = this.safeMediaSrc(b.logoDataUrl);
    const logoImg = safeLogo ? `<img class="elovira-brand-logo" src="${escapeHtml(safeLogo)}" alt="${escapeHtml(b.clinicName)} logo" />` : '';
    const addr = Array.isArray(b.addressLines) ? b.addressLines.map(escapeHtml).join(', ') : '';
    const contacts = [b.phone, b.email, b.website].filter(Boolean).map(escapeHtml).join(' · ');
    const regs = [
      b.registrationNumber ? `Reg: ${escapeHtml(b.registrationNumber)}` : '',
      b.taxId ? `Tax/GSTIN: ${escapeHtml(b.taxId)}` : '',
    ].filter(Boolean).join(' · ');

    const qrBlock = qrDataUrl ? `<div class="elovira-qr-box"><img src="${qrDataUrl}" alt="Verification QR" /></div>` : '';

    return [
      `<header class="elovira-doc-header ${layoutClass}">`,
      `<div>`,
      logoImg,
      `<h1 class="elovira-brand-title">${escapeHtml(b.clinicName)}</h1>`,
      b.tagline ? `<p class="elovira-brand-meta">${escapeHtml(b.tagline)}</p>` : '',
      addr ? `<p class="elovira-brand-meta">${addr}</p>` : '',
      contacts ? `<p class="elovira-brand-meta">${contacts}</p>` : '',
      regs ? `<p class="elovira-brand-meta">${regs}</p>` : '',
      `</div>`,
      qrBlock,
      `</header>`,
    ].join('');
  }

  private buildSignatureSection(b?: Partial<DocumentBrandingProfileDto>): string {
    if (!b) return '';
    const sigSrc = this.safeMediaSrc(b.signatureDataUrl);
    const stampSrc = this.safeMediaSrc(b.stampDataUrl);
    if (!sigSrc && !stampSrc && !b.signatureLabel) return '';
    const sigImg = sigSrc ? `<img class="elovira-sig-img" src="${escapeHtml(sigSrc)}" alt="Signature" />` : '';
    const stampImg = stampSrc ? `<img class="elovira-sig-img" src="${escapeHtml(stampSrc)}" alt="Clinic Stamp" />` : '';
    return `<div class="elovira-signatures">
      <div>${stampImg}${stampSrc ? '<div class="elovira-sig-box">Official Clinic Stamp</div>' : ''}</div>
      <div>${sigImg}<div class="elovira-sig-box">${escapeHtml(b.signatureLabel || 'Authorized Signatory')}</div></div>
    </div>`;
  }

  private buildFooterBar(input: ComposeLayoutInput): string {
    if (input.footerHtml && input.footerHtml.trim()) {
      return `<footer class="elovira-doc-footer">${sanitizeHtmlFragment(input.footerHtml)}</footer>`;
    }
    const b = input.branding;
    return `<footer class="elovira-doc-footer"><span>${escapeHtml(b?.footerLegalText || 'Generated by Elovira Clinical Management System')}</span><span>${escapeHtml(new Date().toISOString().slice(0, 10))}</span></footer>`;
  }
}
