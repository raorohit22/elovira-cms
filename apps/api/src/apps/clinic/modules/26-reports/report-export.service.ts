/**
 * @fileoverview Genuine Binary Excel (XLSX), PDF & CSV Financial/Clinical Report Exporter
 * @module apps/clinic/modules/26-reports/report-export.service
 */

import { BadRequestException, Injectable, Optional } from '@nestjs/common';
import * as ExcelJS from 'exceljs';
import * as PDFDocument from 'pdfkit';
import { AccountingService } from '../../../../modules/accounting/accounting.service';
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

interface ExportDataset {
  title: string;
  headers: string[];
  rows: Array<Array<string | number>>;
}

@Injectable()
export class ReportExportService {
  constructor(
    @Optional() private readonly financialRepo?: FinancialRepository,
    @Optional() private readonly reportsService?: ReportsService,
    @Optional() private readonly accountingService?: AccountingService,
  ) {}

  async generateExport(
    tenantId: string,
    type: ReportExportType,
    format: ReportExportFormat,
    year = '2026',
  ): Promise<{ buffer: Buffer; mimeType: string; filename: string }> {
    const dataset = await this.loadDataset(tenantId, type, year);
    const dateTag = new Date().toISOString().slice(0, 10);

    if (format === 'csv') {
      return {
        buffer: this.renderCsv(dataset),
        mimeType: 'text/csv; charset=utf-8',
        filename: `elovira_${type}_${dateTag}.csv`,
      };
    }
    if (format === 'xlsx') {
      return {
        buffer: await this.renderXlsx(dataset),
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        filename: `elovira_${type}_${dateTag}.xlsx`,
      };
    }
    if (format === 'pdf') {
      return {
        buffer: await this.renderPdf(dataset),
        mimeType: 'application/pdf',
        filename: `elovira_${type}_${dateTag}.pdf`,
      };
    }

    throw new BadRequestException(`Unsupported export format '${format}'`);
  }

  private async loadDataset(tenantId: string, type: ReportExportType, year: string): Promise<ExportDataset> {
    if (type === 'profit-loss' && this.financialRepo) {
      const pl = await this.financialRepo.getProfitAndLoss(tenantId, year);
      return {
        title: `Profit & Loss Statement (FY ${year})`,
        headers: ['Line Item', 'Section', 'Amount (USD)'],
        rows: pl.rows.map((r: { title: string; type: string; amount?: number }) => [
          r.title,
          r.type.toUpperCase(),
          r.amount ?? 0,
        ]),
      };
    }
    if (type === 'income' && this.financialRepo) {
      const inc = await this.financialRepo.getIncomeReport(tenantId);
      return {
        title: 'Clinical Revenue & Income Report',
        headers: ['Source', 'Patient / Payer', 'Date', 'Status', 'Amount (USD)'],
        rows: inc.items.map((i: { incomeSource: string; receivedFrom: string; date: string; status: string; amount: number }) => [
          i.incomeSource,
          i.receivedFrom,
          i.date,
          i.status,
          i.amount,
        ]),
      };
    }
    if (type === 'expense' && this.financialRepo) {
      const exp = await this.financialRepo.getExpenseReport(tenantId);
      return {
        title: 'Operational Expense Report',
        headers: ['Expense', 'Category', 'Purchased By', 'Date', 'Status', 'Amount (USD)'],
        rows: exp.items.map((e: { expenseName: string; category: string; purchasedBy: string; date: string; status: string; amount: number }) => [
          e.expenseName,
          e.category,
          e.purchasedBy,
          e.date,
          e.status,
          e.amount,
        ]),
      };
    }
    if (type === 'appointments' && this.reportsService) {
      const appts = await this.reportsService.getAppointmentReport(tenantId);
      return {
        title: 'Clinic Appointment Report',
        headers: ['Appointment #', 'Patient', 'Doctor', 'Specialty', 'Start Time', 'Status'],
        rows: appts.items.map((a) => [
          a.appointment_number,
          `${a.patient_first_name || ''} ${a.patient_last_name || ''}`.trim(),
          `Dr. ${a.doctor_first_name || ''} ${a.doctor_last_name || ''}`.trim(),
          a.doctor_specialty || 'General',
          new Date(a.start_time).toISOString(),
          a.status,
        ]),
      };
    }
    if (type === 'patients' && this.reportsService) {
      const pats = await this.reportsService.getPatientReport(tenantId);
      return {
        title: 'Registered Patients Directory Report',
        headers: ['MRN', 'Name', 'Gender', 'City', 'Visits', 'Status'],
        rows: pats.items.map((p) => [
          p.mrn,
          `${p.first_name} ${p.last_name}`.trim(),
          p.gender,
          p.city || '-',
          p.total_appointments,
          p.is_active ? 'Active' : 'Archived',
        ]),
      };
    }
    if (type === 'trial-balance' && this.accountingService) {
      const years = await this.accountingService.listFiscalYears(tenantId);
      if (years.length === 0) {
        return { title: 'General Ledger Trial Balance', headers: ['Account #', 'Account Name', 'Type', 'Debit', 'Credit', 'Balance'], rows: [] };
      }
      const tb = await this.accountingService.getTrialBalance(tenantId, years[0].id);
      return {
        title: `General Ledger Trial Balance (${years[0].yearName})`,
        headers: ['Account #', 'Account Name', 'Type', 'Debit', 'Credit', 'Net Balance'],
        rows: tb.accounts.map((a) => [a.accountNumber, a.accountName, a.rootType, a.totalDebit, a.totalCredit, a.netBalance]),
      };
    }

    throw new BadRequestException(`Unknown report export type '${type}'`);
  }

  private renderCsv(dataset: ExportDataset): Buffer {
    const escapeCell = (val: string | number) => {
      const s = String(val ?? '');
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const lines = [
      dataset.headers.map(escapeCell).join(','),
      ...dataset.rows.map((r) => r.map(escapeCell).join(',')),
    ];
    return Buffer.from(lines.join('\r\n'), 'utf8');
  }

  private async renderXlsx(dataset: ExportDataset): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Elovira Clinical Management System';
    const sheet = workbook.addWorksheet(dataset.title.slice(0, 31));

    sheet.addRow([dataset.title]);
    sheet.addRow(dataset.headers);
    sheet.getRow(2).font = { bold: true };
    for (const row of dataset.rows) {
      sheet.addRow(row);
    }

    const arrayBuf = await workbook.xlsx.writeBuffer();
    return Buffer.from(arrayBuf);
  }

  private async renderPdf(dataset: ExportDataset): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      const chunks: Buffer[] = [];
      doc.on('data', (c: Buffer) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.fontSize(16).text('Elovira Clinical Management System', { align: 'left' });
      doc.fontSize(12).text(dataset.title);
      doc.fontSize(9).text(`Generated: ${new Date().toISOString()}`);
      doc.moveDown();

      doc.fontSize(10).text(dataset.headers.join(' | '), { underline: true });
      doc.moveDown(0.3);
      for (const row of dataset.rows.slice(0, 200)) {
        doc.fontSize(9).text(row.map((c) => String(c ?? '')).join(' | '));
      }
      doc.end();
    });
  }
}
