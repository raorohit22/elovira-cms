/**
 * @fileoverview Record History, Revision Comparison & Rollback Types (Module 35)
 * @module modules/history/history.types
 * @description
 * Defines immutable revision history snapshots, field-level difference calculations,
 * and rollback telemetry for high-compliance auditing across business entities.
 *
 * @enterprise-standard MNC Enterprise Record Versioning & Audit History Standard
 */

export interface EntityRevisionRecord {
  id: string;
  entityType: string;
  entityId: string;
  revisionNumber: number;
  snapshot: Record<string, unknown>;
  changedBy: string;
  changeReason?: string;
  tenantId: string;
  createdAt: Date;
}

export interface RevisionFieldDiff {
  field: string;
  oldValue: unknown;
  newValue: unknown;
}
