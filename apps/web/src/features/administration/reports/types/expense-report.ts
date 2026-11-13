/**
 * @file expense-report.ts
 * @description Pure TypeScript definitions for Expense Report matching expense-report.html.
 *
 * Implements:
 * - ExpenseReportItem representing individual expense transactions
 * - ExpenseReportStatus union type ("Approved" | "Pending" | "Rejected" | "New")
 * - ExpenseReportFilter criteria model
 * - ExpenseReportKPICardData for summary cards
 *
 * @module features/administration/reports/types/expense-report
 */

export type ExpenseReportStatus = "Approved" | "Pending" | "Rejected" | "New";

export interface ExpenseReportItem {
  id: string;
  expenseName: string;
  category: string;
  amount: number;
  date: string;
  purchasedBy: string;
  status: ExpenseReportStatus;
  paymentMethod: string;
}

export interface ExpenseReportFilter {
  dateRange?: string;
  category?: string;
  purchasedBy?: string;
  status?: string;
}

export interface ExpenseReportKPICardData {
  title: string;
  amount: string;
  trendPercentage: string;
  isPositive: boolean;
  colorScheme: "primary" | "success" | "warning" | "danger";
  bgImage: string;
}
