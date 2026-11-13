/**
 * @fileoverview Master Data Management (MDM) & Reference Data Types (Module 22)
 * @module modules/reference-data/reference-data.types
 * @description
 * Defines data structures for tenant-scoped master data reference tables, lookup codes,
 * hierarchical taxonomies, and standardized enumerations across microservices.
 *
 * @enterprise-standard MNC Enterprise Reference Data Architecture Standard
 */

export interface ReferenceTableRecord {
  id: string;
  code: string; // e.g. 'COUNTRIES', 'PAYMENT_TERMS', 'ORDER_STATUS'
  name: string;
  description?: string;
  isHierarchical: boolean;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReferenceItemRecord {
  id: string;
  tableCode: string;
  code: string; // e.g. 'US', 'NET_30', 'APPROVED'
  label: string;
  parentCode?: string;
  sortOrder: number;
  isActive: boolean;
  metadata?: Record<string, unknown>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
}
