/**
 * @file profit-loss.ts
 * @description Pure TypeScript models for Profit & Loss financial statement matching profit-and-loss.html.
 *
 * Implements:
 * - ProfitLossRowType defining structure (header, item, subtotal, total)
 * - ProfitLossStatementRow representing monthly figures and total
 * - ProfitLossKPICardData for top-level summary cards
 *
 * @module features/administration/reports/types/profit-loss
 */

export type ProfitLossRowType = "header" | "item" | "subtotal" | "total";

export interface ProfitLossStatementRow {
  id: string;
  title: string;
  type: ProfitLossRowType;
  jan?: string;
  feb?: string;
  mar?: string;
  apr?: string;
  may?: string;
  total?: string;
  isExpense?: boolean;
}

export interface ProfitLossKPICardData {
  title: string;
  amount: string;
  trendPercentage: string;
  isPositive: boolean;
  colorScheme: "primary" | "success" | "warning" | "danger";
}
