/**
 * @fileoverview Sequential Numbering & Naming Series Types (Module 26)
 * @module modules/numbering/numbering.types
 * @description
 * Defines data structures and patterns for enterprise sequential auto-incrementation,
 * dynamic prefix/suffix formatting, and automated temporal resets (yearly/monthly).
 *
 * @enterprise-standard MNC Enterprise Concurrency-Safe Document Numbering Specification
 */

export type SeriesResetPolicy = 'never' | 'yearly' | 'monthly';

export interface NamingSeriesRecord {
  id: string;
  seriesKey: string; // e.g. 'INV', 'PO', 'ORDER'
  prefix: string; // e.g. 'INV'
  pattern: string; // e.g. '{PREFIX}-{YYYY}-{MM}-{#####}'
  currentNumber: number;
  step: number;
  padding: number;
  resetPolicy: SeriesResetPolicy;
  lastResetYear?: number;
  lastResetMonth?: number;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
}
