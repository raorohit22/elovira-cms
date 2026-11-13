/**
 * @fileoverview Submittable & Amendable Document Ledger Types (Frappe Accounting Standard)
 * @module modules/documents/ledger/ledger.types
 * @description
 * Defines the immutable document states and metadata contracts for audit-compliant
 * enterprise records (such as Invoices, Purchase Orders, Contracts, and Clinical Charts).
 */

export enum DocStatus {
  DRAFT = 0,
  SUBMITTED = 1,
  CANCELLED = 2,
}

export interface LedgerDocument {
  id: string;
  tenantId: string;
  entityType: string;
  docstatus: DocStatus;
  amendedFrom?: string | null;
  amendmentVersion: number;
  submittedAt?: string | null;
  cancelledAt?: string | null;
  cancellationReason?: string | null;
  payload: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface AmendmentChainNode {
  id: string;
  docstatus: DocStatus;
  amendmentVersion: number;
  amendedFrom?: string | null;
  submittedAt?: string | null;
  cancelledAt?: string | null;
}
