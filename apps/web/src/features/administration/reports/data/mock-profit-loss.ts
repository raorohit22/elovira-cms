/**
 * @file mock-profit-loss.ts
 * @description Standardized initial financial dataset and KPI statistics for Profit & Loss Report matching profit-and-loss.html.
 *
 * Implements:
 * - Income breakdown (Consultation Fees, Lab Revenue, Pharmacy Sales, Gross Profit)
 * - Expense breakdown (Doctor Payouts, Staff Salaries, Rent & Utilities, Medical Supplies, Lab Consumables, Maintenance & Repair, Total Expense)
 * - Net Income bottom line
 * - 4 Summary KPI cards with percentage comparisons against last month
 *
 * @module features/administration/reports/data/mock-profit-loss
 */

import type {
  ProfitLossStatementRow,
  ProfitLossKPICardData,
} from "../types/profit-loss";

export const INITIAL_PROFIT_LOSS_KPIS: ProfitLossKPICardData[] = [
  {
    title: "Total Income",
    amount: "$125,150",
    trendPercentage: "5.62%",
    isPositive: true,
    colorScheme: "primary",
  },
  {
    title: "Total Expenses",
    amount: "$91,800",
    trendPercentage: "11.4%",
    isPositive: true,
    colorScheme: "success",
  },
  {
    title: "Net Profit",
    amount: "$91,800",
    trendPercentage: "8.52%",
    isPositive: true,
    colorScheme: "warning",
  },
  {
    title: "Profit Margin (%)",
    amount: "26.6%",
    trendPercentage: "7.45%",
    isPositive: false,
    colorScheme: "danger",
  },
];

export const INITIAL_PROFIT_LOSS_ROWS: ProfitLossStatementRow[] = [
  // Income Section
  {
    id: "inc-header",
    title: "Income",
    type: "header",
  },
  {
    id: "inc-consultation",
    title: "Consultation Fees",
    type: "item",
    jan: "$50,125",
    feb: "$25,750",
    mar: "$25,750",
    apr: "$25,750",
    may: "$25,750",
    total: "$25,750",
  },
  {
    id: "inc-lab",
    title: "Lab Revenue",
    type: "item",
    jan: "$75,900",
    feb: "$50,125",
    mar: "$50,125",
    apr: "$50,125",
    may: "$50,125",
    total: "$50,125",
  },
  {
    id: "inc-pharmacy",
    title: "Pharmacy Sales",
    type: "item",
    jan: "$151,775",
    feb: "$75,900",
    mar: "$75,900",
    apr: "$75,900",
    may: "$75,900",
    total: "$75,900",
  },
  {
    id: "inc-gross-profit",
    title: "Gross Profit",
    type: "subtotal",
    jan: "$25,750",
    feb: "$151,775",
    mar: "$151,775",
    apr: "$151,775",
    may: "$151,775",
    total: "$151,775",
  },

  // Expense Section
  {
    id: "exp-header",
    title: "Expense",
    type: "header",
    isExpense: true,
  },
  {
    id: "exp-doctor",
    title: "Doctor Payouts",
    type: "item",
    isExpense: true,
    jan: "$50,125",
    feb: "$25,750",
    mar: "$25,750",
    apr: "$25,750",
    may: "$25,750",
    total: "$25,750",
  },
  {
    id: "exp-salaries",
    title: "Staff Salaries",
    type: "item",
    isExpense: true,
    jan: "$75,900",
    feb: "$50,125",
    mar: "$50,125",
    apr: "$50,125",
    may: "$50,125",
    total: "$50,125",
  },
  {
    id: "exp-rent",
    title: "Rent & Utilities",
    type: "item",
    isExpense: true,
    jan: "$15,000",
    feb: "$75,900",
    mar: "$75,900",
    apr: "$75,900",
    may: "$75,900",
    total: "$87,650",
  },
  {
    id: "exp-supplies",
    title: "Medical Supplies",
    type: "item",
    isExpense: true,
    jan: "$18,200",
    feb: "$15,000",
    mar: "$15,000",
    apr: "$15,000",
    may: "$15,000",
    total: "$15,000",
  },
  {
    id: "exp-consumables",
    title: "Lab Consumables",
    type: "item",
    isExpense: true,
    jan: "$75,900",
    feb: "$18,200",
    mar: "$18,200",
    apr: "$18,200",
    may: "$18,200",
    total: "$18,200",
  },
  {
    id: "exp-maintenance",
    title: "Maintenance & Repair",
    type: "item",
    isExpense: true,
    jan: "$99,999",
    feb: "$20,800",
    mar: "$20,800",
    apr: "$20,800",
    may: "$20,800",
    total: "$20,800",
  },
  {
    id: "exp-total",
    title: "Total Expense",
    type: "subtotal",
    isExpense: true,
    jan: "$2,69,276",
    feb: "$99,999",
    mar: "$99,999",
    apr: "$99,999",
    may: "$99,999",
    total: "$151,775",
  },

  // Final Net Income Summary
  {
    id: "net-income",
    title: "Net Income",
    type: "total",
    jan: "$2,69,276",
    feb: "$2,75,638",
    mar: "$2,51,629",
    apr: "$7,96,543",
    may: "$7,96,543",
    total: "$2,75,638",
  },
];
