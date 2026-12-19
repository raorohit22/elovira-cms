/**
 * @fileoverview PDF-Lib Post-Processing Utilities (Metadata, Watermark, Page Numbers, Merge)
 * @module modules/documents/engine/pdf-lib-processor.helper
 */

import { PDFDocument, PDFImage, StandardFonts, degrees, rgb } from 'pdf-lib';

export interface PdfPostProcessOptions {
  title?: string;
  author?: string;
  subject?: string;
  watermarkText?: string;
  watermarkImageDataUrl?: string;
  watermarkOpacity?: number;
  stampPageNumbers?: boolean;
}

async function embedWatermarkImage(doc: PDFDocument, dataUrl?: string): Promise<PDFImage | null> {
  if (!dataUrl) return null;
  const match = dataUrl.trim().match(/^data:image\/(png|jpeg|jpg);base64,([a-zA-Z0-9+/=]+)$/i);
  if (!match) return null;
  try {
    const rawBytes = Buffer.from(match[2], 'base64');
    return match[1].toLowerCase() === 'png'
      ? await doc.embedPng(rawBytes)
      : await doc.embedJpg(rawBytes);
  } catch {
    return null;
  }
}

export async function postProcessPdfBuffer(
  buffer: Buffer,
  options: PdfPostProcessOptions,
): Promise<Buffer> {
  const doc = await PDFDocument.load(buffer);

  if (options.title) doc.setTitle(options.title);
  doc.setAuthor(options.author || 'Elovira Clinic Management System');
  if (options.subject) doc.setSubject(options.subject);
  doc.setCreator('Elovira Enterprise Document Engine');
  doc.setProducer('Elovira CMS');

  const embeddedImage = await embedWatermarkImage(doc, options.watermarkImageDataUrl);
  const opacity = Math.min(0.5, Math.max(0.04, Number(options.watermarkOpacity ?? 0.12)));

  if (embeddedImage || options.watermarkText || options.stampPageNumbers) {
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const boldFont = await doc.embedFont(StandardFonts.HelveticaBold);
    const pages = doc.getPages();
    const total = pages.length;

    pages.forEach((page, index) => {
      const { width, height } = page.getSize();

      if (embeddedImage) {
        const dims = embeddedImage.scale(1);
        const maxW = width * 0.52;
        const maxH = height * 0.42;
        const ratio = Math.min(maxW / Math.max(1, dims.width), maxH / Math.max(1, dims.height));
        const drawW = dims.width * ratio;
        const drawH = dims.height * ratio;
        page.drawImage(embeddedImage, {
          x: (width - drawW) / 2,
          y: (height - drawH) / 2,
          width: drawW,
          height: drawH,
          opacity,
        });
      } else if (options.watermarkText && options.watermarkText.trim()) {
        const text = options.watermarkText.trim().slice(0, 32);
        const fontSize = Math.min(48, Math.max(18, width * 0.08));
        const textWidth = boldFont.widthOfTextAtSize(text, fontSize);
        page.drawText(text, {
          x: Math.max(20, (width - textWidth * 0.72) / 2),
          y: height * 0.42,
          size: fontSize,
          font: boldFont,
          color: rgb(0.45, 0.5, 0.58),
          opacity,
          rotate: degrees(32),
        });
      }

      if (options.stampPageNumbers && width >= 180) {
        const label = `Page ${index + 1} of ${total}`;
        const labelWidth = font.widthOfTextAtSize(label, 8);
        page.drawText(label, {
          x: Math.max(16, width - labelWidth - 20),
          y: 12,
          size: 8,
          font,
          color: rgb(0.4, 0.45, 0.55),
        });
      }
    });
  }

  const outBytes = await doc.save();
  return Buffer.from(outBytes);
}

export async function mergePdfBuffers(buffers: ReadonlyArray<Buffer>): Promise<Buffer> {
  const merged = await PDFDocument.create();
  for (const buf of buffers) {
    const src = await PDFDocument.load(buf);
    const indices = src.getPageIndices();
    const copied = await merged.copyPages(src, indices);
    copied.forEach((page) => merged.addPage(page));
  }
  const bytes = await merged.save();
  return Buffer.from(bytes);
}
