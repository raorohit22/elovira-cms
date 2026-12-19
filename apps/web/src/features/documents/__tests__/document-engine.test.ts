import { describe, expect, it } from 'vitest';
import { fromMmFrontend, mmToScreenPx, resolveSheetDimensionsMm, toMmFrontend } from '../utils/paper-units';
import { extractDocumentErrorMessage } from '../utils/document-form.utils';
import { expandPermissionAliases, hasAllPermissions, hasAnyPermission } from '@/lib/permissions';

describe('Document Engine Frontend Utilities & Permissions', () => {
  it('converts mm, cm, inches and screen px cleanly', () => {
    expect(toMmFrontend(21, 'cm')).toBe(210);
    expect(toMmFrontend(8.5, 'in')).toBe(215.9);
    expect(fromMmFrontend(297, 'cm')).toBe(29.7);
    expect(mmToScreenPx(210)).toBeGreaterThan(780);
  });

  it('swaps portrait sheet dims cleanly when orientation is landscape', () => {
    const dims = resolveSheetDimensionsMm({
      presetCode: 'A4',
      widthMm: 210,
      heightMm: 297,
      displayUnit: 'mm',
      orientation: 'landscape',
      marginsMm: { top: 12, bottom: 12, left: 12, right: 12 },
    });
    expect(dims.widthMm).toBe(297);
    expect(dims.heightMm).toBe(210);
  });

  it('resolves canonical and legacy document permissions accurately', () => {
    expect(expandPermissionAliases('documents.document.print')).toContain('documents:print');
    expect(
      hasAllPermissions(['documents.template.create', 'documents:export'], {
        permissions: ['documents:*'],
      }),
    ).toBe(true);
    expect(
      hasAllPermissions(['documents.template.create', 'documents:export'], {
        permissions: ['documents.*'],
      }),
    ).toBe(true);
    expect(
      hasAnyPermission(['documents:audit:read', 'audit:read'], {
        permissions: ['documents.audit.read'],
      }),
    ).toBe(true);
    expect(
      hasAnyPermission(['documents.document.export'], {
        permissions: ['documents:*'],
        deniedPermissions: ['documents:export'],
      }),
    ).toBe(false);
  });

  it('extracts clear messages from Error objects, ApiError payloads, and validation arrays', () => {
    expect(extractDocumentErrorMessage(new Error('Network timeout'), 'Fallback')).toBe('Network timeout');
    expect(extractDocumentErrorMessage({ statusCode: 413, message: 'request entity too large' }, 'Fallback')).toBe(
      'request entity too large',
    );
    expect(extractDocumentErrorMessage({ message: ['opacity must not exceed 0.8', 'invalid url'] }, 'Fallback')).toBe(
      'opacity must not exceed 0.8; invalid url',
    );
    expect(extractDocumentErrorMessage(null, 'Fallback error')).toBe('Fallback error');
  });
});
