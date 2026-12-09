/**
 * @fileoverview File Content & Magic Byte Security Validator
 * @module modules/files/utils/content-validator
 * @description
 * High-security binary payload inspection engine.
 * Validates file headers (magic bytes) against declared MIME types and detects
 * disguised executables, scripts, or polyglot malware.
 *
 * @enterprise-standard OWASP Top 10 A08:2021-Software and Data Integrity Failures
 */

import { BadRequestException } from '@nestjs/common';

export interface ContentValidationOptions {
  strict?: boolean;
}

/**
 * Known binary magic byte signatures.
 */
const MAGIC_SIGNATURES = {
  PDF: [0x25, 0x50, 0x44, 0x46, 0x2d], // %PDF-
  PNG: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], // .PNG....
  JPEG: [0xff, 0xd8, 0xff], // JPEG SOI
  ZIP_OPENXML: [0x50, 0x4b, 0x03, 0x04], // PK.. (DOCX, XLSX, ZIP)
  EXE_MZ: [0x4d, 0x5a], // MZ Windows PE
  ELF: [0x7f, 0x45, 0x4c, 0x46], // .ELF Linux binary
  MACHO_32: [0xfe, 0xed, 0xfa, 0xce],
  MACHO_64: [0xfe, 0xed, 0xfa, 0xcf],
  JAVA_CLASS: [0xca, 0xfe, 0xba, 0xbe],
};

/**
 * Checks if a buffer matches a specific prefix byte pattern.
 */
function matchesBytes(buffer: Buffer, pattern: number[], offset = 0): boolean {
  if (buffer.length < offset + pattern.length) return false;
  for (let i = 0; i < pattern.length; i++) {
    if (buffer[offset + i] !== pattern[i]) return false;
  }
  return true;
}

/**
 * Inspects a binary buffer and asserts that it matches the declared MIME type
 * and does not contain prohibited executable binary headers.
 *
 * @param mimeType Declared MIME type
 * @param content Binary payload buffer
 * @param options Optional strict mode flags
 * @throws BadRequestException If content is disguised executable or violates MIME type
 */
export function validateFileContent(
  mimeType: string,
  content: Buffer,
  options?: ContentValidationOptions,
): void {
  if (!content || content.length === 0) {
    throw new BadRequestException('Uploaded file is empty (0 bytes)');
  }

  // 1. Prohibited Executable Detection: Immediately reject executables in ALL environments
  if (matchesBytes(content, MAGIC_SIGNATURES.EXE_MZ)) {
    throw new BadRequestException('Prohibited file content: Windows PE/Executable binary detected (SEC-005)');
  }
  if (matchesBytes(content, MAGIC_SIGNATURES.ELF)) {
    throw new BadRequestException('Prohibited file content: Linux ELF binary detected (SEC-005)');
  }
  if (matchesBytes(content, MAGIC_SIGNATURES.JAVA_CLASS)) {
    throw new BadRequestException('Prohibited file content: Compiled binary / Java bytecode detected (SEC-005)');
  }
  if (matchesBytes(content, MAGIC_SIGNATURES.MACHO_32) || matchesBytes(content, MAGIC_SIGNATURES.MACHO_64)) {
    throw new BadRequestException('Prohibited file content: Mach-O binary detected (SEC-005)');
  }

  // Reject shebang script headers if disguised as non-text
  if (content.length >= 2 && content[0] === 0x23 && content[1] === 0x21 && !mimeType.startsWith('text/')) {
    throw new BadRequestException('Prohibited file content: Shell script executable detected (SEC-005)');
  }

  const normalizedMime = mimeType.toLowerCase().trim();
  const isStrict = options?.strict || process.env.NODE_ENV === 'production';

  // 2. Format-Specific Magic Byte Validation
  switch (normalizedMime) {
    case 'application/pdf':
      if (matchesBytes(content, MAGIC_SIGNATURES.PDF)) {
        return;
      }
      if (isStrict) {
        throw new BadRequestException("File content header does not match declared MIME type 'application/pdf' (Missing %PDF- magic bytes)");
      }
      break;

    case 'application/dicom':
      if (matchesBytes(content, [0x44, 0x49, 0x43, 0x4d], 128)) {
        return;
      }
      if (isStrict) {
        throw new BadRequestException("File content header does not match declared MIME type 'application/dicom' (Missing DICM preamble at offset 128)");
      }
      break;

    case 'image/png':
      if (matchesBytes(content, MAGIC_SIGNATURES.PNG)) {
        return;
      }
      if (isStrict) {
        throw new BadRequestException("File content header does not match declared MIME type 'image/png' (Missing PNG magic bytes)");
      }
      break;

    case 'image/jpeg':
      if (matchesBytes(content, MAGIC_SIGNATURES.JPEG)) {
        return;
      }
      if (isStrict) {
        throw new BadRequestException("File content header does not match declared MIME type 'image/jpeg' (Missing JPEG SOI magic bytes)");
      }
      break;

    case 'image/webp':
      if (
        matchesBytes(content, [0x52, 0x49, 0x46, 0x46]) && // RIFF
        matchesBytes(content, [0x57, 0x45, 0x42, 0x50], 8) // WEBP at offset 8
      ) {
        return;
      }
      if (isStrict) {
        throw new BadRequestException("File content header does not match declared MIME type 'image/webp' (Missing RIFF/WEBP magic bytes)");
      }
      break;

    case 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
      if (matchesBytes(content, MAGIC_SIGNATURES.ZIP_OPENXML)) {
        return;
      }
      if (isStrict) {
        throw new BadRequestException("File content header does not match declared MIME type 'XLSX' (Missing PK magic bytes)");
      }
      break;

    case 'application/json':
      try {
        const text = content.toString('utf8').trim();
        if ((text.startsWith('{') && text.endsWith('}')) || (text.startsWith('[') && text.endsWith(']'))) {
          JSON.parse(text);
          return;
        }
        if (isStrict) {
          throw new BadRequestException("File content is not valid JSON format");
        }
      } catch {
        if (isStrict) {
          throw new BadRequestException("File content is not valid JSON format");
        }
      }
      break;

    case 'text/csv':
    case 'text/plain':
      // Ensure no binary null characters in text files
      for (let i = 0; i < Math.min(content.length, 1024); i++) {
        if (content[i] === 0x00) {
          throw new BadRequestException('Prohibited file content: Binary data found in text/csv upload');
        }
      }
      break;
  }
}
