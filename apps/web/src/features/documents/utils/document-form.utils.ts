/**
 * @fileoverview Shared Media Upload & API Error Helpers for Document Engine UI
 * @module features/documents/utils/document-form.utils
 */

import { toast } from '@elovira/ui';

/** Maximum image size accepted by clinic branding and watermark pickers (3 MB -> ~4.1 MB base64). */
export const MAX_DOCUMENT_IMAGE_BYTES = 3 * 1024 * 1024;

const ALLOWED_IMAGE_MIME_PATTERN = /^image\/(png|jpeg|jpg|webp|gif)$/i;

/**
 * Validates and converts an uploaded image File into a data URL for clinic branding or print watermarks.
 */
export function readDocumentImageFile(
  file: File,
  onLoaded: (dataUrl: string) => void,
  label = 'Image',
): void {
  if (!ALLOWED_IMAGE_MIME_PATTERN.test(file.type)) {
    toast.error(`${label} must be a PNG, JPEG, WEBP, or GIF image`);
    return;
  }
  if (file.size > MAX_DOCUMENT_IMAGE_BYTES) {
    toast.error(`${label} must be smaller than 3 MB`);
    return;
  }
  const reader = new FileReader();
  reader.onerror = () => {
    toast.error(`Failed to read ${label.toLowerCase()} file`);
  };
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      onLoaded(reader.result);
    }
  };
  reader.readAsDataURL(file);
}

/**
 * Extracts a human-readable message from standard Error objects, plain ApiError payloads, or unknown throws.
 */
export function extractDocumentErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message.trim()) {
    return err.message;
  }
  if (typeof err === 'object' && err !== null && 'message' in err) {
    const rawMessage = (err as { message?: unknown }).message;
    if (Array.isArray(rawMessage) && rawMessage.length > 0) {
      return rawMessage.map((entry) => String(entry)).join('; ');
    }
    if (typeof rawMessage === 'string' && rawMessage.trim()) {
      return rawMessage;
    }
  }
  if (typeof err === 'string' && err.trim()) {
    return err;
  }
  return fallback;
}
