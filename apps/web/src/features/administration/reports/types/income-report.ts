/**
 * @file income-report.ts
 * @description Enterprise TypeScript models for Income Report matching income-report.html.
 *
 * Implements:
 * - IncomeReportItem representing each report transaction row
 * - IncomeReportStatus union type ("Received" | "Pending")
 * - IncomeReportFilter for date range, payer, payment method, and status filtering
 * - IncomeReportKPI for top-level summary cards
 *
 * @module features/administration/reports/types/income-report
 */

export type IncomeReportStatus = "Received" | "Pending";

export type PaymentMethod = "PayPal" | "Debit Card" | "Cheque" | "Cash";

export interface IncomeReportItem {
  id: string;
  incomeSource: string;
  amount: number;
  date: string;
  receivedFrom: string;
  paymentMethod: PaymentMethod;
  status: IncomeReportStatus;
}

export interface IncomeReportFilter {
  dateRange?: string;
  receivedFrom?: string;
  paymentMethod?: string;
  status?: string;
}

export interface IncomeReportKPICardData {
  title: string;
  amount: string;
  progress: number;
  trendPercentage: string;
  isPositive: boolean;
  colorScheme: "primary" | "success" | "warning" | "danger";
}
