/**
 * @fileoverview Import, Export & Bulk Data Operations Types (Module 23)
 * @module modules/data-exchange/data-exchange.types
 * @description
 * Defines data structures and status tracking for bulk CSV/JSON ingestion,
 * asynchronous chunked processing, dry-run schema validations, and datasets export.
 *
 * @enterprise-standard MNC Enterprise Bulk Data Processing & Exchange Standard
 */

export type DataExchangeFormat = 'csv' | 'json';
export type ImportJobStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface RowValidationError {
  row: number;
  field?: string;
  error: string;
}

export interface ImportJobRecord {
  id: string;
  entityType: string;
  format: DataExchangeFormat;
  totalRows: number;
  processedRows: number;
  successfulRows: number;
  failedRows: number;
  errors: RowValidationError[];
  status: ImportJobStatus;
  isDryRun: boolean;
  tenantId: string;
  createdAt: Date;
  completedAt?: Date;
}
