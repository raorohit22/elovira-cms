/**
 * @fileoverview Reporting, Analytics & Query Engine Service (Module 24)
 * @module modules/reporting/reporting.service
 * @description
 * In-memory analytics and query aggregation engine providing:
 * - Dynamic group-by partitioning
 * - Numerical reductions: count, sum, average, min, max
 * - Grand total summary metrics
 * - Multi-tenant isolated report cataloging
 *
 * @enterprise-standard MNC Enterprise Analytical Engine Standard
 */

import { Injectable, Logger, NotFoundException, Optional } from '@nestjs/common';
import { DatabaseService } from '../../infrastructure/database/database.service';
import * as crypto from 'crypto';
import {
  ReportDefinition,
  ReportExecutionResult,
  ReportMetric,
} from './reporting.types';
import { CreateReportDto } from './dtos/create-report.dto';

@Injectable()
export class ReportingService {
  private readonly logger = new Logger(ReportingService.name);

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  // tenantId -> Map<reportId, ReportDefinition>
  private readonly reports = new Map<string, Map<string, ReportDefinition>>();

  /**
   * Defines a new analytical report schema.
   *
   * @param tenantId - Calling tenant domain scope.
   * @param dto - Report metrics and grouping fields.
   */
  async createReport(tenantId: string, dto: CreateReportDto): Promise<ReportDefinition> {
    let tenantReports = this.reports.get(tenantId);
    if (!tenantReports) {
      tenantReports = new Map();
      this.reports.set(tenantId, tenantReports);
    }

    const report: ReportDefinition = {
      id: `rep_${crypto.randomBytes(8).toString('hex')}`,
      name: dto.name,
      entityType: dto.entityType,
      metrics: dto.metrics,
      groupBy: dto.groupBy,
      tenantId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    tenantReports.set(report.id, report);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO report_definitions (id, name, entity_type, metrics, group_by, tenant_id, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, metrics = EXCLUDED.metrics, updated_at = EXCLUDED.updated_at`,
          [report.id, report.name, report.entityType, JSON.stringify(report.metrics), report.groupBy || [], tenantId, report.createdAt, report.updatedAt],
          tenantId
        );
      } catch (err) {
        this.logger.warn(`[ReportingService] DB insert error: ${(err as Error).message}`);
      }
    }

    this.logger.log(`[ReportingService] Registered report '${report.name}' (${report.id}) for tenant: ${tenantId}`);
    return report;
  }

  /**
   * Lists all report definitions for a tenant (hydrated from PostgreSQL when configured).
   */
  async listReports(tenantId: string): Promise<ReportDefinition[]> {
    if (this.dbService?.getPool?.()) {
      try {
        const res = await this.dbService.query<Record<string, unknown>>(
          `SELECT * FROM report_definitions WHERE tenant_id = $1 ORDER BY updated_at DESC`,
          [tenantId],
          tenantId,
        );
        const tenantMap = this.reports.get(tenantId) || new Map<string, ReportDefinition>();
        for (const r of res.rows) {
          const def: ReportDefinition = {
            id: String(r.id),
            name: String(r.name),
            entityType: String(r.entity_type),
            metrics: (typeof r.metrics === 'string' ? JSON.parse(r.metrics) : r.metrics) as ReportMetric[],
            groupBy: Array.isArray(r.group_by) ? r.group_by.map(String) : undefined,
            tenantId: String(r.tenant_id),
            createdAt: new Date(String(r.created_at)),
            updatedAt: new Date(String(r.updated_at)),
          };
          tenantMap.set(def.id, def);
        }
        this.reports.set(tenantId, tenantMap);
        return Array.from(tenantMap.values());
      } catch (err) {
        this.logger.warn(`[ReportingService] listReports DB fallback: ${(err as Error).message}`);
      }
    }
    const tenantReports = this.reports.get(tenantId);
    return tenantReports ? Array.from(tenantReports.values()) : [];
  }

  /**
   * Executes analytical aggregation of an arbitrary dataset according to the report definition.
   *
   * @param tenantId - Tenant scope.
   * @param reportId - Registered report ID.
   * @param dataset - Flat array of record objects to aggregate.
   */
  async executeReport(
    tenantId: string,
    reportId: string,
    dataset: Record<string, unknown>[],
  ): Promise<ReportExecutionResult> {
    let report = this.reports.get(tenantId)?.get(reportId) || null;
    if (!report && this.dbService?.getPool?.()) {
      await this.listReports(tenantId);
      report = this.reports.get(tenantId)?.get(reportId) || null;
    }

    if (!report) {
      throw new NotFoundException(`Report '${reportId}' not found for tenant '${tenantId}'`);
    }

    const hasGrouping = report.groupBy && report.groupBy.length > 0;
    const groups = new Map<string, Record<string, unknown>[]>();

    if (hasGrouping) {
      for (const row of dataset) {
        const groupKey = report.groupBy!.map((k) => String(row[k] ?? '')).join('::');
        const bucket = groups.get(groupKey) || [];
        bucket.push(row);
        groups.set(groupKey, bucket);
      }
    } else {
      groups.set('ALL', dataset);
    }

    const resultRows: Record<string, unknown>[] = [];
    const grandTotals: Record<string, number> = {};

    // Initialize grand totals
    for (const m of report.metrics) {
      grandTotals[m.alias] = 0;
    }

    for (const [groupKey, bucket] of groups.entries()) {
      const rowResult: Record<string, unknown> = {};

      if (hasGrouping) {
        const values = groupKey.split('::');
        report.groupBy!.forEach((k, idx) => {
          rowResult[k] = values[idx];
        });
      }

      for (const metric of report.metrics) {
        const calculated = this.calculateMetric(bucket, metric);
        rowResult[metric.alias] = calculated;
      }

      resultRows.push(rowResult);
    }

    // Calculate overall summary across whole dataset
    for (const metric of report.metrics) {
      grandTotals[metric.alias] = this.calculateMetric(dataset, metric);
    }

    this.logger.log(`[ReportingService] Executed report ${report.id}: ${resultRows.length} aggregated rows produced`);
    return {
      reportId: report.id,
      rows: resultRows,
      summary: grandTotals,
      executedAt: new Date(),
    };
  }

  private calculateMetric(rows: Record<string, unknown>[], metric: ReportMetric): number {
    if (rows.length === 0) return 0;

    if (metric.fn === 'count') {
      return rows.length;
    }

    const numericValues = rows
      .map((r) => Number(r[metric.field]))
      .filter((n) => !isNaN(n));

    if (numericValues.length === 0) return 0;

    switch (metric.fn) {
      case 'sum':
        return Math.round(numericValues.reduce((a, b) => a + b, 0) * 100) / 100;
      case 'avg':
        const sum = numericValues.reduce((a, b) => a + b, 0);
        return Math.round((sum / numericValues.length) * 100) / 100;
      case 'min':
        return Math.min(...numericValues);
      case 'max':
        return Math.max(...numericValues);
      default:
        return 0;
    }
  }
}
