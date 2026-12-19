/**
 * @fileoverview Structured Vector PDFKit Adapter (Fallback & Streaming Engine)
 * @module modules/documents/engine/pdfkit-pdf.adapter
 * @description
 * Deterministic pure-Node PDF generator built with PDFKit and bufferPages.
 * Renders custom dimensions (A0-A6, Letter, Legal, Thermal 58/80mm, Labels, Cards),
 * repeating clinic headers, multi-page tables with repeated column headers,
 * verification QR codes, signatures, watermarks, and localized text cleanly.
 */

import { Injectable } from '@nestjs/common';
import * as PDFDocument from 'pdfkit';
import * as QRCode from 'qrcode';
import type {
  DocumentBrandingProfileDto,
  FooterPlacementMode,
  HeaderPlacementMode,
} from '@elovira/contracts';
import { EffectivePaperMetrics } from './paper-size.service';

export interface StructuredPdfTable {
  headers: string[];
  rows: Array<Array<string | number>>;
}

export interface StructuredPdfInput {
  title: string;
  subtitle?: string;
  metrics: EffectivePaperMetrics;
  branding?: Partial<DocumentBrandingProfileDto>;
  htmlContent?: string;
  table?: StructuredPdfTable;
  keyValues?: Array<{ label: string; value: string }>;
  notes?: string;
  qrPayload?: string;
  includeHeaderFooter?: boolean;
  headerPlacement?: HeaderPlacementMode;
  footerPlacement?: FooterPlacementMode;
}

@Injectable()
export class PdfKitPdfAdapter {
  async renderPdf(input: StructuredPdfInput): Promise<Buffer> {
    const qrBuffer = input.qrPayload && input.branding?.showQrCode !== false
      ? await QRCode.toBuffer(input.qrPayload, { width: 84, margin: 1 }).catch(() => null)
      : null;

    return new Promise((resolve, reject) => {
      const { widthPt, heightPt, marginsPt } = input.metrics;
      const doc = new PDFDocument({
        size: [widthPt, heightPt],
        margins: marginsPt,
        bufferPages: true,
        autoFirstPage: true,
      });
      const chunks: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const contentWidth = widthPt - marginsPt.left - marginsPt.right;
      const isCompact = Boolean(input.metrics.config.isThermal) || input.metrics.widthMm < 120;
      const showHeaderFooter = input.includeHeaderFooter !== false;
      const headerPlacement: HeaderPlacementMode = input.headerPlacement === 'first_page' ? 'first_page' : 'every_page';
      const footerPlacement: FooterPlacementMode = input.footerPlacement === 'last_page' ? 'last_page' : 'every_page';

      let headerReserveHeight = 0;
      if (showHeaderFooter) {
        headerReserveHeight = this.drawBrandingHeader(doc, input, contentWidth, isCompact, qrBuffer);
      }

      const footerReservePt = showHeaderFooter && !isCompact ? 26 : 8;
      const contTopY =
        showHeaderFooter && headerPlacement === 'every_page'
          ? marginsPt.top + headerReserveHeight
          : marginsPt.top;

      doc.font('Helvetica-Bold').fontSize(isCompact ? 10 : 13).fillColor('#0f172a').text(input.title, {
        width: contentWidth,
      });
      if (input.subtitle) {
        doc.font('Helvetica').fontSize(isCompact ? 7.5 : 9).fillColor('#475569').text(input.subtitle, {
          width: contentWidth,
        });
      }
      doc.moveDown(0.5);

      if (input.keyValues && input.keyValues.length > 0) {
        this.drawKeyValueBlock(doc, input.keyValues, contentWidth, isCompact);
      }

      const table = input.table || this.extractTableFromHtml(input.htmlContent);
      if (table && table.headers.length > 0) {
        this.drawPaginatedTable(doc, table, marginsPt, contentWidth, heightPt, isCompact, contTopY, footerReservePt);
      } else if (input.htmlContent) {
        const lines = this.extractPlainLinesFromHtml(input.htmlContent);
        doc.font('Helvetica').fontSize(isCompact ? 8 : 9.5).fillColor('#1e293b');
        for (const line of lines) {
          if (doc.y + 14 > heightPt - marginsPt.bottom - footerReservePt) {
            doc.addPage();
            doc.y = contTopY;
          }
          doc.text(line, { width: contentWidth });
        }
      }

      if (input.notes) {
        doc.moveDown(0.6);
        doc.font('Helvetica-Oblique').fontSize(isCompact ? 7.5 : 9).fillColor('#475569').text(input.notes, {
          width: contentWidth,
        });
      }

      if (showHeaderFooter && input.branding?.signatureLabel && !isCompact) {
        this.drawSignatureArea(doc, input.branding.signatureLabel, marginsPt.left, contentWidth, heightPt, marginsPt.bottom + footerReservePt);
      }

      if (showHeaderFooter) {
        const range = doc.bufferedPageRange();
        for (let i = range.start; i < range.start + range.count; i += 1) {
          doc.switchToPage(i);
          if (i > range.start && headerPlacement === 'every_page') {
            this.drawBrandingHeader(doc, input, contentWidth, isCompact, qrBuffer);
          }
          const isLastPage = i === range.start + range.count - 1;
          if (!isCompact && (footerPlacement === 'every_page' || isLastPage)) {
            this.drawBottomFooter(doc, input.branding, marginsPt.left, contentWidth, heightPt, marginsPt.bottom);
          }
        }
      }

      doc.end();
    });
  }

  private drawBrandingHeader(
    doc: PDFKit.PDFDocument,
    input: StructuredPdfInput,
    contentWidth: number,
    isCompact: boolean,
    qrBuffer: Buffer | null,
  ): number {
    const b = input.branding;
    const clinicName = b?.clinicName || 'Elovira Clinic';
    const startX = doc.page.margins.left;
    const startY = doc.page.margins.top;

    if (qrBuffer && !isCompact) {
      doc.image(qrBuffer, startX + contentWidth - 48, startY, { width: 46, height: 46 });
    }

    doc.font('Helvetica-Bold').fontSize(isCompact ? 10 : 14).fillColor(b?.primaryColor || '#1d4ed8')
      .text(clinicName, startX, startY, { width: qrBuffer && !isCompact ? contentWidth - 54 : contentWidth });

    const metaParts = [
      b?.tagline,
      Array.isArray(b?.addressLines) ? b!.addressLines.join(', ') : '',
      [b?.phone, b?.email].filter(Boolean).join(' · '),
      b?.taxId ? `Tax ID: ${b.taxId}` : '',
    ].filter((s): s is string => Boolean(s && s.trim()));

    if (metaParts.length > 0) {
      doc.font('Helvetica').fontSize(isCompact ? 6.5 : 8).fillColor('#475569')
        .text(metaParts.join(' | '), { width: qrBuffer && !isCompact ? contentWidth - 54 : contentWidth });
    }

    const lineY = Math.max(doc.y + 4, qrBuffer && !isCompact ? startY + 50 : doc.y + 4);
    doc.moveTo(startX, lineY).lineTo(startX + contentWidth, lineY).lineWidth(1).strokeColor('#cbd5e1').stroke();
    doc.y = lineY + 8;
    return doc.y - startY;
  }

  private drawKeyValueBlock(
    doc: PDFKit.PDFDocument,
    items: ReadonlyArray<{ label: string; value: string }>,
    contentWidth: number,
    isCompact: boolean,
  ): void {
    doc.fontSize(isCompact ? 7.5 : 9);
    for (const item of items) {
      doc.font('Helvetica-Bold').fillColor('#334155').text(`${item.label}: `, { continued: true, width: contentWidth });
      doc.font('Helvetica').fillColor('#0f172a').text(item.value || '-', { width: contentWidth });
    }
    doc.moveDown(0.5);
  }

  private drawPaginatedTable(
    doc: PDFKit.PDFDocument,
    table: StructuredPdfTable,
    marginsPt: { top: number; bottom: number; left: number; right: number },
    contentWidth: number,
    heightPt: number,
    isCompact: boolean,
    contTopY: number,
    footerReservePt: number,
  ): void {
    const colCount = Math.max(1, table.headers.length);
    const colWidth = contentWidth / colCount;
    const fontSize = isCompact ? 6.8 : Math.max(7.2, Math.min(9, 54 / colCount));
    const rowHeight = isCompact ? 16 : 20;

    const drawHeaderRow = () => {
      const y = doc.y;
      doc.rect(marginsPt.left, y, contentWidth, rowHeight).fill('#f1f5f9');
      doc.font('Helvetica-Bold').fontSize(fontSize).fillColor('#0f172a');
      table.headers.forEach((h, idx) => {
        doc.text(String(h), marginsPt.left + idx * colWidth + 3, y + 4, {
          width: colWidth - 6,
          height: rowHeight - 4,
          ellipsis: true,
        });
      });
      doc.y = y + rowHeight;
    };

    drawHeaderRow();

    for (let r = 0; r < table.rows.length; r += 1) {
      if (doc.y + rowHeight > heightPt - marginsPt.bottom - footerReservePt) {
        doc.addPage();
        doc.y = contTopY;
        drawHeaderRow();
      }
      const y = doc.y;
      if (r % 2 === 1) {
        doc.rect(marginsPt.left, y, contentWidth, rowHeight).fill('#f8fafc');
      }
      doc.font('Helvetica').fontSize(fontSize).fillColor('#1e293b');
      const row = table.rows[r];
      for (let c = 0; c < colCount; c += 1) {
        doc.text(String(row[c] ?? ''), marginsPt.left + c * colWidth + 3, y + 4, {
          width: colWidth - 6,
          height: rowHeight - 4,
          ellipsis: true,
        });
      }
      doc.moveTo(marginsPt.left, y + rowHeight).lineTo(marginsPt.left + contentWidth, y + rowHeight).lineWidth(0.4).strokeColor('#e2e8f0').stroke();
      doc.y = y + rowHeight;
    }
  }

  private drawSignatureArea(
    doc: PDFKit.PDFDocument,
    label: string,
    left: number,
    contentWidth: number,
    heightPt: number,
    bottomReserved: number,
  ): void {
    if (doc.y > heightPt - bottomReserved - 48) {
      doc.addPage();
    }
    const sigY = Math.max(doc.y + 18, heightPt - bottomReserved - 32);
    const sigX = left + contentWidth - 150;
    doc.moveTo(sigX, sigY).lineTo(sigX + 150, sigY).lineWidth(0.8).strokeColor('#64748b').stroke();
    doc.font('Helvetica').fontSize(8.5).fillColor('#475569').text(label, sigX, sigY + 4, {
      width: 150,
      align: 'center',
    });
  }

  private drawBottomFooter(
    doc: PDFKit.PDFDocument,
    branding: Partial<DocumentBrandingProfileDto> | undefined,
    left: number,
    contentWidth: number,
    heightPt: number,
    bottomMargin: number,
  ): void {
    const footerY = heightPt - bottomMargin - 16;
    doc.moveTo(left, footerY - 4).lineTo(left + contentWidth, footerY - 4).lineWidth(0.6).strokeColor('#cbd5e1').stroke();
    const legal = branding?.footerLegalText || 'Generated by Elovira Clinical Management System';
    doc.font('Helvetica').fontSize(7.5).fillColor('#64748b').text(legal, left, footerY, {
      width: Math.max(80, contentWidth - 90),
      height: 12,
      ellipsis: true,
    });
  }

  private extractTableFromHtml(html?: string): StructuredPdfTable | null {
    if (!html) return null;
    const tableMatch = html.match(/<table[\s\S]*?>([\s\S]*?)<\/table>/i);
    if (!tableMatch) return null;

    const strip = (s: string) =>
      s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();

    const headerCells = Array.from(tableMatch[1].matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/gi)).map((m) => strip(m[1]));
    if (headerCells.length === 0) return null;

    const bodyMatch = tableMatch[1].match(/<tbody[\s\S]*?>([\s\S]*?)<\/tbody>/i);
    const rowsHtml = bodyMatch ? bodyMatch[1] : tableMatch[1];
    const rows: Array<Array<string | number>> = [];

    for (const tr of rowsHtml.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
      const tds = Array.from(tr[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)).map((m) => strip(m[1]));
      if (tds.length > 0) rows.push(tds);
    }
    return { headers: headerCells, rows };
  }

  private extractPlainLinesFromHtml(html: string): string[] {
    return html
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<(h[1-6]|p|div|li|tr|br)\b[^>]*>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .split('\n')
      .map((l) => l.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
  }
}
