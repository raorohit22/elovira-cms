/**
 * @fileoverview Entity Lifecycle, Soft Deletes & Trash Management Types (Module 32)
 * @module modules/trash/trash.types
 * @description
 * Defines data structures and retention contracts for enterprise trash bins,
 * soft deletion state tracking, atomic record restoration, and scheduled purge policies.
 *
 * @enterprise-standard MNC Enterprise Soft-Delete & Data Preservation Standard
 */

export interface TrashItemRecord {
  id: string;
  entityType: string; // e.g. 'Customer', 'Invoice', 'Document'
  entityId: string;
  entityName: string;
  deletedBy: string;
  deletedAt: Date;
  purgeAt: Date; // e.g. 30 days retention window
  payload: Record<string, unknown>; // Preserved serialized snapshot
  tenantId: string;
}
