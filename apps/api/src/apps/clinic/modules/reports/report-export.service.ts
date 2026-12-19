/**
 * @fileoverview Centralized Binary Excel (XLSX), PDF & CSV Financial/Clinical Report Exporter
 * @module apps/clinic/modules/reports/report-export.service
 * @description
 * Delegates all tabular report serialization to Elovira's core Document & Export Engine:
 * - ExcelJS formatted workbooks (custom widths, currency/date formats, freeze panes, auto-filters, SUM formulas)
 * - Formula-injection-safe UTF-8 BOM CSV with configurable delimiter
 * - Full multi-page branded PDFs (removing the previous 200-row cap) with repeated headers & page numbers
 */

import { BadRequestException, Injectable, Optional } from '@nestjs/common';
import type { CsvDelimiter, ExportColumnSpec } from '@elovira/contracts';
import { RequestContext } from '../../../../common/context/request-context';
import { AccountingService } from '../../../../modules/accounting/accounting.service';
import { AuditService } from '../../../../modules/audit/audit.service';
import { CsvExporterService } from '../../../../modules/documents/engine/csv-exporter.service';
import { ExcelExporterService } from '../../../../modules/documents/engine/excel-exporter.service';
import { PdfGeneratorService } from '../../../../modules/documents/engine/pdf-generator.service';
import { DocumentBrandingService } from '../../../../modules/documents/services/document-branding.service';
import { DocumentExportJobsService } from '../../../../modules/documents/services/document-export-jobs.service';
import { recordDocumentAudit } from '../../../../modules/documents/services/document-audit.helper';
import { FinancialRepository } from '../../repositories/financial.repository';
import { ReportsService } from './reports.service';

export type ReportExportFormat = 'csv' | 'xlsx' | 'pdf';
export type ReportExportType =
  | 'profit-loss'
  | 'income'
  | 'expense'
  | 'appointments'
  | 'patients'
  | 'trial-balance';

export interface ReportExportFilterOptions {
  year?: string;
  dateFrom?: string;
  dateTo?: string;
  status?: string;
  delimiter?: CsvDelimiter;
}

interface ExportDataset {
  title: string;
  documentType: string;
  columns: ExportColumnSpec[];
  rows: Array<Record<string, unknown>>;
}

@Injectable()
export class ReportExportService {
  private readonly excelFallback = new ExcelExporterService();
  private readonly csvFallback = new CsvExporterService();

  constructor(
    @Optional() private readonly financialRepo?: FinancialRepository,
    @Optional() private readonly reportsService?: ReportsService,
    @Optional() private readonly accountingService?: AccountingService,
    @Optional() private readonly excelExporter?: ExcelExporterService,
    @Optional() private readonly csvExporter?: CsvExporterService,
    @Optional() private readonly pdfGenerator?: PdfGeneratorService,
    @Optional() private readonly docBranding?: DocumentBrandingService,
    @Optional() private readonly exportJobs?: DocumentExportJobsService,
    @Optional() private readonly auditService?: AuditService,
  ) {}

  async generateExport(
    tenantId: string,
    type: ReportExportType,
    format: ReportExportFormat,
    yearOrOpts: string | ReportExportFilterOptions = '2026',
  ): Promise<{ buffer: Buffer; mimeType: string; filename: string }> {
    const opts: ReportExportFilterOptions =
      typeof yearOrOpts === 'string' ? { year: yearOrOpts } : yearOrOpts;
    const dataset = await this.loadDataset(tenantId, type, opts);
    const filteredRows = this.applyDateAndStatusFilters(dataset.rows, opts);
    const dateTag = new Date().toISOString().slice(0, 10);
    const actorId = RequestContext.getUserId() || 'system';
    const settings = this.docBranding ? await this.docBranding.getEngineSettings(tenantId) : null;
    const branding = this.docBranding ? await this.docBranding.getBrandingProfile(tenantId) : undefined;

    let result: { buffer: Buffer; mimeType: string; filename: string };

    if (format === 'csv') {
      const csvEngine = this.csvExporter || this.csvFallback;
      const buffer = csvEngine.generateCsvBuffer(dataset.columns, filteredRows, {
        delimiter: opts.delimiter || settings?.csvDefaultDelimiter || ',',
        includeBom: settings?.csvIncludeBom ?? true,
        dateFormat: settings?.csvDateFormat || 'yyyy-mm-dd',
      });
      result = {
        buffer,
        mimeType: 'text/csv; charset=utf-8',
        filename: `elovira_${type}_${dateTag}.csv`,
      };
    } else if (format === 'xlsx') {
      const xlsxEngine = this.excelExporter || this.excelFallback;
      const buffer = await xlsxEngine.generateWorkbook(
        [
          {
            name: dataset.title,
            title: dataset.title,
            subtitle: `${branding?.clinicName || 'Elovira Clinical Management System'} · ${filteredRows.length} rows`,
            columns: dataset.columns,
            rows: filteredRows,
          },
        ],
        {
          freezeHeader: settings?.xlsxFreezeHeaderRow ?? true,
          autoFilter: settings?.xlsxIncludeAutoFilter ?? true,
          includeSummaryRow: settings?.xlsxIncludeSummaryRow ?? true,
          includeTotalsFormula: true,
          additionalSheets: true,
        },
      );
      result = {
        buffer,
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        filename: `elovira_${type}_${dateTag}.xlsx`,
      };
    } else if (format === 'pdf') {
      if (!this.pdfGenerator) {
        throw new BadRequestException('PDF generation service unavailable');
      }
      const { buffer } = await this.pdfGenerator.generatePdf({
        title: dataset.title,
        subtitle: `Generated: ${dateTag} · Total Records: ${filteredRows.length}`,
        table: {
          headers: dataset.columns.map((c) => c.header),
          rows: filteredRows.map((row) =>
            dataset.columns.map((c) => (row[c.key] === null || row[c.key] === undefined ? '' : String(row[c.key]))),
          ),
        },
        paper: { presetCode: settings?.defaultPaperPreset || 'A4', orientation: 'landscape' },
        branding,
        includeHeaderFooter: settings?.showHeaderFooterByDefault ?? true,
        includePageNumbers: settings?.includePageNumbers ?? true,
        showBackgroundGraphics: settings?.printBackgroundGraphics ?? true,
        enginePreference: settings?.pdfEnginePreference || 'auto',
      });
      result = {
        buffer,
        mimeType: 'application/pdf',
        filename: `elovira_${type}_${dateTag}.pdf`,
      };
    } else {
      throw new BadRequestException(`Unsupported export format '${format}'`);
    }

    await this.exportJobs?.recordActivityEvent({
      tenantId,
      actorId,
      documentType: dataset.documentType,
      action: format === 'xlsx' ? 'export_xlsx' : format === 'csv' ? 'export_csv' : 'pdf',
      format,
      rowCount: filteredRows.length,
      status: 'completed',
      fileName: result.filename,
      mimeType: result.mimeType,
      sizeBytes: result.buffer.length,
      completedAt: new Date().toISOString(),
    }).catch(() => undefined);

    await recordDocumentAudit(this.auditService, {
      tenantId,
      actorId,
      action:
        format === 'xlsx'
          ? 'DOCUMENT_EXPORTED_XLSX'
          : format === 'csv'
            ? 'DOCUMENT_EXPORTED_CSV'
            : 'DOCUMENT_PDF_DOWNLOADED',
      documentType: dataset.documentType,
      format,
      rowCount: filteredRows.length,
    });

    return result;
  }

  private applyDateAndStatusFilters(
    rows: Array<Record<string, unknown>>,
    opts: ReportExportFilterOptions,
  ): Array<Record<string, unknown>> {
    return rows.filter((row) => {
      if (opts.status && String(row.status || '').toLowerCase() !== opts.status.toLowerCase()) {
        return false;
      }
      if (opts.dateFrom || opts.dateTo) {
        const rawDate = row.date || row.startTime || row.createdAt;
        if (rawDate) {
          const d = new Date(String(rawDate)).toISOString().slice(0, 10);
          if (opts.dateFrom && d < opts.dateFrom.slice(0, 10)) return false;
          if (opts.dateTo && d > opts.dateTo.slice(0, 10)) return false;
        }
      }
      return true;
    });
  }

  private async loadDataset(
    tenantId: string,
    type: ReportExportType,
    opts: ReportExportFilterOptions,
  ): Promise<ExportDataset> {
    const year = opts.year || '2026';
    if (type === 'profit-loss' && this.financialRepo) {
      const pl = await this.financialRepo.getProfitAndLoss(tenantId, year);
      return {
        title: `Profit & Loss Statement (FY ${year})`,
        documentType: 'profit_loss_report',
        columns: [
          { key: 'title', header: 'Line Item', type: 'text', width: 38, aggregate: 'none' },
          { key: 'section', header: 'Section', type: 'text', width: 18, aggregate: 'none' },
          { key: 'amount', header: 'Amount', type: 'currency', width: 18, aggregate: 'sum' },
        ],
        rows: pl.rows.map((r: { title: string; type: string; amount?: number }) => ({
          title: r.title,
          section: r.type.toUpperCase(),
          amount: r.amount ?? 0,
        })),
      };
    }
    if (type === 'income' && this.financialRepo) {
      const inc = await this.financialRepo.getIncomeReport(tenantId);
      return {
        title: 'Clinical Revenue & Income Report',
        documentType: 'income_report',
        columns: [
          { key: 'source', header: 'Source', type: 'text', width: 24 },
          { key: 'payer', header: 'Patient / Payer', type: 'text', width: 26 },
          { key: 'date', header: 'Date', type: 'date', width: 14 },
          { key: 'status', header: 'Status', type: 'text', width: 14 },
          { key: 'amount', header: 'Amount', type: 'currency', width: 16, aggregate: 'sum' },
        ],
        rows: inc.items.map((i: { incomeSource: string; receivedFrom: string; date: string; status: string; amount: number }) => ({
          source: i.incomeSource,
          payer: i.receivedFrom,
          date: i.date,
          status: i.status,
          amount: i.amount,
        })),
      };
    }
    if (type === 'expense' && this.financialRepo) {
      const exp = await this.financialRepo.getExpenseReport(tenantId);
      return {
        title: 'Operational Expense Report',
        documentType: 'expense_report',
        columns: [
          { key: 'expenseName', header: 'Expense', type: 'text', width: 26 },
          { key: 'category', header: 'Category', type: 'text', width: 20 },
          { key: 'purchasedBy', header: 'Purchased By', type: 'text', width: 20 },
          { key: 'date', header: 'Date', type: 'date', width: 14 },
          { key: 'status', header: 'Status', type: 'text', width: 14 },
          { key: 'amount', header: 'Amount', type: 'currency', width: 16, aggregate: 'sum' },
        ],
        rows: exp.items.map((e: { expenseName: string; category: string; purchasedBy: string; date: string; status: string; amount: number }) => ({
          expenseName: e.expenseName,
          category: e.category,
          purchasedBy: e.purchasedBy,
          date: e.date,
          status: e.status,
          amount: e.amount,
        })),
      };
    }
    if (type === 'appointments' && this.reportsService) {
      const appts = await this.reportsService.getAppointmentReport(tenantId);
      return {
        title: 'Clinic Appointment Report',
        documentType: 'appointment_report',
        columns: [
          { key: 'appointmentNumber', header: 'Appointment #', type: 'text', width: 18 },
          { key: 'patient', header: 'Patient', type: 'text', width: 24 },
          { key: 'doctor', header: 'Doctor', type: 'text', width: 24 },
          { key: 'specialty', header: 'Specialty', type: 'text', width: 20 },
          { key: 'startTime', header: 'Start Time', type: 'datetime', width: 22 },
          { key: 'status', header: 'Status', type: 'text', width: 14 },
        ],
        rows: appts.items.map((a) => ({
          appointmentNumber: a.appointment_number,
          patient: `${a.patient_first_name || ''} ${a.patient_last_name || ''}`.trim(),
          doctor: `Dr. ${a.doctor_first_name || ''} ${a.doctor_last_name || ''}`.trim(),
          specialty: a.doctor_specialty || 'General',
          startTime: new Date(a.start_time).toISOString(),
          status: a.status,
        })),
      };
    }
    if (type === 'patients' && this.reportsService) {
      const pats = await this.reportsService.getPatientReport(tenantId);
      return {
        title: 'Registered Patients Directory Report',
        documentType: 'patient_report',
        columns: [
          { key: 'mrn', header: 'MRN', type: 'text', width: 16 },
          { key: 'name', header: 'Name', type: 'text', width: 26 },
          { key: 'gender', header: 'Gender', type: 'text', width: 12 },
          { key: 'city', header: 'City', type: 'text', width: 18 },
          { key: 'visits', header: 'Visits', type: 'number', width: 10, aggregate: 'sum' },
          { key: 'status', header: 'Status', type: 'text', width: 14 },
        ],
        rows: pats.items.map((p) => ({
          mrn: p.mrn,
          name: `${p.first_name} ${p.last_name}`.trim(),
          gender: p.gender,
          city: p.city || '-',
          visits: p.total_appointments,
          status: p.is_active ? 'Active' : 'Archived',
        })),
      };
    }
    if (type === 'trial-balance' && this.accountingService) {
      const years = await this.accountingService.listFiscalYears(tenantId);
      if (years.length === 0) {
        return {
          title: 'General Ledger Trial Balance',
          documentType: 'trial_balance_report',
          columns: [
            { key: 'accountNumber', header: 'Account #', type: 'text', width: 14 },
            { key: 'accountName', header: 'Account Name', type: 'text', width: 30 },
            { key: 'rootType', header: 'Type', type: 'text', width: 16 },
            { key: 'totalDebit', header: 'Debit', type: 'currency', width: 16, aggregate: 'sum' },
            { key: 'totalCredit', header: 'Credit', type: 'currency', width: 16, aggregate: 'sum' },
            { key: 'netBalance', header: 'Net Balance', type: 'currency', width: 16, aggregate: 'sum' },
          ],
          rows: [],
        };
      }
      const tb = await this.accountingService.getTrialBalance(tenantId, years[0].id);
      return {
        title: `General Ledger Trial Balance (${years[0].yearName})`,
        documentType: 'trial_balance_report',
        columns: [
          { key: 'accountNumber', header: 'Account #', type: 'text', width: 14 },
          { key: 'accountName', header: 'Account Name', type: 'text', width: 30 },
          { key: 'rootType', header: 'Type', type: 'text', width: 16 },
          { key: 'totalDebit', header: 'Debit', type: 'currency', width: 16, aggregate: 'sum' },
          { key: 'totalCredit', header: 'Credit', type: 'currency', width: 16, aggregate: 'sum' },
          { key: 'netBalance', header: 'Net Balance', type: 'currency', width: 16, aggregate: 'sum' },
        ],
        rows: tb.accounts.map((a) => ({
          accountNumber: a.accountNumber,
          accountName: a.accountName,
          rootType: a.rootType,
          totalDebit: a.totalDebit,
          totalCredit: a.totalCredit,
          netBalance: a.netBalance,
        })),
      };
    }

    throw new BadRequestException(`Unknown report export type '${type}'`);
  }
}
