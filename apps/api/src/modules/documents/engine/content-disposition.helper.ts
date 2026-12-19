/**
 * @fileoverview RFC 5987 Content-Disposition Sanitization Helper
 * @module modules/documents/engine/content-disposition.helper
 */

export function sanitizeDownloadFilename(rawFilename: string, fallback = 'document.bin'): string {
  const cleaned = String(rawFilename || '')
    .replace(/[\r\n\x00-\x1f\x7f]/g, '')
    .replace(/[/\\:*?"<>|]/g, '_')
    .trim();
  return cleaned || fallback;
}

export function buildContentDisposition(
  mode: 'attachment' | 'inline',
  rawFilename: string,
  fallback = 'document.bin',
): string {
  const safe = sanitizeDownloadFilename(rawFilename, fallback);
  const asciiSafe = safe.replace(/[^\x20-\x7e]/g, '_');
  const encoded = encodeURIComponent(safe);
  return `${mode}; filename="${asciiSafe}"; filename*=UTF-8''${encoded}`;
}
