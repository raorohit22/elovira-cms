/**
 * @fileoverview Master Data Management (MDM) & Reference Data Types (Module 22)
 * @module modules/reference-data/reference-data.types
 * @description
 * Defines data structures for tenant-scoped and platform-shared master data reference tables,
 * lookup codes, hierarchical taxonomies, and standardized enumerations across modules.
 */

export type ReferenceLifecycleStatus = 'Active' | 'Inactive' | 'Archived';

export interface ReferenceTableRecord {
  id: string;
  code: string;
  name: string;
  description?: string;
  category?: string;
  icon?: string;
  isHierarchical: boolean;
  isSystem?: boolean;
  isGlobalShared?: boolean;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReferenceItemRecord {
  id: string;
  tableCode: string;
  code: string;
  label: string;
  description?: string;
  parentCode?: string;
  sortOrder: number;
  isActive: boolean;
  status: ReferenceLifecycleStatus;
  isGlobalShared?: boolean;
  metadata?: Record<string, unknown>;
  tenantId: string;
  createdBy?: string;
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}
