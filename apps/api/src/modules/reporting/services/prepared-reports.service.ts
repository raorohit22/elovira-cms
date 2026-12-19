/**
 * @fileoverview Prepared Reports & Asynchronous Report Snapshot Engine
 * @module modules/reporting/services/prepared-reports.service
 */

import { Injectable, Logger, NotFoundException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { ExcelExporterService } from '../../documents/engine/excel-exporter.service';
import { FileStorageService } from '../../files/file-storage.service';

export type PreparedReportStatus = 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface PreparedReportRecord {
  id: string;
  tenantId: string;
  reportName: string;
  status: PreparedReportStatus;
  requestedBy: string;
  executionTimeMs: number;
  rowCount: number;
  resultUri: string | null;
  filters: Record<string, unknown>;
  createdAt: string;
  completedAt: string | null;
}

@Injectable()
export class PreparedReportsService {
  private readonly logger = new Logger(PreparedReportsService.name);
  private readonly reports = new Map<string, PreparedReportRecord>();
  private readonly excelFallback = new ExcelExporterService();

  constructor(
    @Optional() private readonly dbService?: DatabaseService,
    @Optional() private readonly fileStorage?: FileStorageService,
    @Optional() private readonly excelExporter?: ExcelExporterService,
  ) {}

  async requestReport(
    tenantId: string,
    requestedBy: string,
    reportName: string,
    filters: Record<string, unknown> = {},
  ): Promise<PreparedReportRecord> {
    const id = `prep_rep_${crypto.randomBytes(8).toString('hex')}`;
    const record: PreparedReportRecord = {
      id,
      tenantId,
      reportName,
      status: 'QUEUED',
      requestedBy,
      executionTimeMs: 0,
      rowCount: 0,
      resultUri: null,
      filters,
      createdAt: new Date().toISOString(),
      completedAt: null,
    };

    this.reports.set(`${tenantId}:${id}`, record);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO prepared_reports (id, tenant_id, report_name, status, requested_by, execution_time_ms, row_count, result_uri, filters, created_at, completed_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
           ON CONFLICT (id) DO NOTHING`,
          [
            record.id,
            tenantId,
            record.reportName,
            record.status,
            record.requestedBy,
            record.executionTimeMs,
            record.rowCount,
            record.resultUri,
            JSON.stringify(record.filters || {}),
            record.createdAt,
            record.completedAt,
          ],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[PreparedReportsService] DB insert warning: ${(err as Error).message}`);
      }
    }

    await this.processReportExecution(tenantId, id);
    return this.reports.get(`${tenantId}:${id}`)!;
  }

  private async processReportExecution(tenantId: string, id: string): Promise<void> {
    const record = this.reports.get(`${tenantId}:${id}`);
    if (!record) return;

    record.status = 'PROCESSING';
    const startTime = Date.now();
    const rows = await this.collectSnapshotRows(tenantId, record);

    const xlsxEngine = this.excelExporter || this.excelFallback;
    const buffer = await xlsxEngine.generateWorkbook([
      {
        name: record.reportName.slice(0, 31),
        title: record.reportName,
        subtitle: `Tenant: ${tenantId} · Requested by ${record.requestedBy}`,
        columns: [
          { key: 'metric', header: 'Metric / Entry', type: 'text', width: 32 },
          { key: 'category', header: 'Category', type: 'text', width: 20 },
          { key: 'value', header: 'Value', type: 'number', width: 16, aggregate: 'sum' },
        ],
        rows,
      },
    ]);

    let resultUri = `/documents/exports/history`;
    if (this.fileStorage) {
      const stored = await this.fileStorage
        .storeFile(
          `${record.id}.xlsx`,
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          buffer,
          true,
        )
        .catch(() => null);
      if (stored) resultUri = `/files/${stored.id}/content`;
    }

    record.status = 'COMPLETED';
    record.executionTimeMs = Math.max(1, Date.now() - startTime);
    record.rowCount = rows.length;
    record.resultUri = resultUri;
    record.completedAt = new Date().toISOString();

    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        `UPDATE prepared_reports
         SET status = $1, execution_time_ms = $2, row_count = $3, result_uri = $4, completed_at = $5
         WHERE id = $6 AND tenant_id = $7`,
        [record.status, record.executionTimeMs, record.rowCount, record.resultUri, record.completedAt, id, tenantId],
        tenantId,
      ).catch(() => undefined);
    }

    this.logger.log(`[PreparedReportsService] Compiled report ${record.id}: ${record.rowCount} rows in ${record.executionTimeMs}ms`);
  }

  private async collectSnapshotRows(
    tenantId: string,
    record: PreparedReportRecord,
  ): Promise<Array<Record<string, unknown>>> {
    if (!this.dbService?.getPool?.()) {
      return Object.entries(record.filters || {}).map(([k, v]) => ({
        metric: `Filter: ${k}`,
        category: record.reportName,
        value: typeof v === 'number' ? v : 1,
      }));
    }
    try {
      const res = await this.dbService.query<{ metric: string; val: string }>(
        `SELECT 'Patients' AS metric, COUNT(*)::text AS val FROM cln_patients WHERE tenant_id = $1
         UNION ALL
         SELECT 'Appointments' AS metric, COUNT(*)::text AS val FROM cln_appointments WHERE tenant_id = $1
         UNION ALL
         SELECT 'Invoices' AS metric, COUNT(*)::text AS val FROM cln_invoices WHERE tenant_id = $1`,
        [tenantId],
        tenantId,
      );
      return res.rows.map((r) => ({
        metric: r.metric,
        category: record.reportName,
        value: Number(r.val || 0),
      }));
    } catch {
      return [];
    }
  }

  async getReport(tenantId: string, id: string): Promise<PreparedReportRecord> {
    if (this.dbService?.getPool?.()) {
      try {
        const res = await this.dbService.query<Record<string, unknown>>(
          `SELECT * FROM prepared_reports WHERE id = $1 AND tenant_id = $2 LIMIT 1`,
          [id, tenantId],
          tenantId,
        );
        if (res.rows[0]) {
          const r = res.rows[0];
          const hydrated: PreparedReportRecord = {
            id: String(r.id),
            tenantId: String(r.tenant_id),
            reportName: String(r.report_name),
            status: String(r.status) as PreparedReportStatus,
            requestedBy: String(r.requested_by),
            executionTimeMs: Number(r.execution_time_ms ?? 0),
            rowCount: Number(r.row_count ?? 0),
            resultUri: r.result_uri ? String(r.result_uri) : null,
            filters: (typeof r.filters === 'string' ? JSON.parse(r.filters) : r.filters || {}) as Record<string, unknown>,
            createdAt: new Date(String(r.created_at)).toISOString(),
            completedAt: r.completed_at ? new Date(String(r.completed_at)).toISOString() : null,
          };
          this.reports.set(`${tenantId}:${id}`, hydrated);
          return hydrated;
        }
      } catch (err) {
        this.logger.warn(`[PreparedReportsService] DB getReport warning: ${(err as Error).message}`);
      }
    }
    const record = this.reports.get(`${tenantId}:${id}`);
    if (!record) {
      throw new NotFoundException(`Prepared report '${id}' not found`);
    }
    return record;
  }
}
