/**
 * @fileoverview Document Generation, Templates & Printing Types (Module 25)
 * @module modules/documents/documents.types
 * @description
 * Defines data structures and contracts for document template registries,
 * token interpolation, iterative block rendering, and printable format generation.
 *
 * @enterprise-standard MNC Enterprise Document Generation Standard
 */

export type DocumentFormat = 'html' | 'text' | 'markdown';

export interface DocumentTemplateRecord {
  id: string;
  code: string; // e.g. 'INVOICE_STANDARD', 'PAYROLL_STATEMENT'
  name: string;
  format: DocumentFormat;
  content: string; // Template string with {{placeholder}} syntax
  headerTemplate?: string;
  footerTemplate?: string;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface RenderedDocumentResult {
  templateCode: string;
  format: DocumentFormat;
  content: string;
  renderedAt: Date;
}
