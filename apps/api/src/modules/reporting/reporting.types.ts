/**
 * @fileoverview Reporting, Analytics & Query Engine Types (Module 24)
 * @module modules/reporting/reporting.types
 * @description
 * Defines data structures and contracts for analytical query definitions,
 * multi-field grouping, statistical aggregations (count, sum, avg, min, max),
 * and tenant-isolated reporting execution.
 *
 * @enterprise-standard MNC Enterprise Analytical Reporting & Query Specification
 */

export type AggregateFunction = 'count' | 'sum' | 'avg' | 'min' | 'max';

export interface ReportMetric {
  field: string;
  fn: AggregateFunction;
  alias: string;
}

export interface ReportDefinition {
  id: string;
  name: string;
  entityType: string;
  metrics: ReportMetric[];
  groupBy?: string[];
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReportExecutionResult {
  reportId: string;
  rows: Record<string, unknown>[];
  summary: Record<string, number>;
  executedAt: Date;
}
