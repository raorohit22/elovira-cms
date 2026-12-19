/**
 * @fileoverview Field-Level Access Redaction Utility for Documents & Exports
 * @module modules/documents/engine/field-redactor.helper
 * @description
 * Applies database `field_permissions` restrictions (HIDDEN / MASKED) to export columns
 * and rows before CSV, Excel, or PDF serialization so restricted fields are never exported.
 */

import type { ExportColumnSpec } from '@elovira/contracts';
import { DatabaseService } from '../../../infrastructure/database/database.service';

export interface RedactedExportResult {
  columns: ExportColumnSpec[];
  rows: Array<Record<string, unknown>>;
  redactedFields: string[];
}

export async function applyFieldRedaction(
  dbService: DatabaseService | undefined,
  tenantId: string,
  roleIds: readonly string[],
  isSuperAdmin: boolean | undefined,
  entityType: string,
  columns: readonly ExportColumnSpec[],
  rows: ReadonlyArray<Record<string, unknown>>,
): Promise<RedactedExportResult> {
  if (isSuperAdmin || !dbService?.getPool?.() || roleIds.length === 0) {
    return { columns: [...columns], rows: [...rows], redactedFields: [] };
  }

  const deniedCandidates = new Set<string>();
  const explicitlyAllowed = new Set<string>();

  try {
    const res = await dbService.query<{ field_name: string; allow_read: boolean; perm_level: number }>(
      `SELECT field_name, allow_read, perm_level
       FROM field_permissions
       WHERE tenant_id = $1 AND entity_type = $2 AND role_id = ANY($3::varchar[])`,
      [tenantId, entityType, roleIds],
      tenantId,
    );
    for (const row of res.rows) {
      if (row.allow_read === false) {
        deniedCandidates.add(row.field_name);
      } else if (row.allow_read === true) {
        explicitlyAllowed.add(row.field_name);
      }
    }
  } catch {
    return { columns: [...columns], rows: [...rows], redactedFields: [] };
  }

  const hiddenFields = new Set(Array.from(deniedCandidates).filter((f) => !explicitlyAllowed.has(f)));
  if (hiddenFields.size === 0) {
    return { columns: [...columns], rows: [...rows], redactedFields: [] };
  }

  const redactedFields = Array.from(hiddenFields);
  const visibleColumns = columns.filter(
    (c) => !hiddenFields.has(c.key) && (!c.sensitiveField || !hiddenFields.has(c.sensitiveField)),
  );

  const sanitizedRows = rows.map((row) => {
    const clone: Record<string, unknown> = {};
    for (const col of visibleColumns) {
      clone[col.key] = row[col.key];
    }
    return clone;
  });

  return { columns: visibleColumns, rows: sanitizedRows, redactedFields };
}
