/**
 * @file mock-expense-report.ts
 * @description Standardized initial dataset and KPI statistics for Expense Report matching expense-report.html.
 *
 * Implements:
 * - 10 authentic hospital expense records with categories, amounts, dates, purchasers, status, and payment methods
 * - 4 Summary KPI cards with decorative SVG backgrounds (Total Expenses, Doctor Payouts, Staff Salaries, Utilities & Rent)
 * - Filter reference lists for Category, Purchaser, and Status
 *
 * @module features/administration/reports/data/mock-expense-report
 */

import widgetBg05 from "@/assets/img/bg/widget-bg-05.svg";
import widgetBg06 from "@/assets/img/bg/widget-bg-06.svg";
import widgetBg07 from "@/assets/img/bg/widget-bg-07.svg";
import widgetBg08 from "@/assets/img/bg/widget-bg-08.svg";
import type {
  ExpenseReportItem,
  ExpenseReportKPICardData,
} from "../types/expense-report";

export const INITIAL_EXPENSE_REPORT_ITEMS: ExpenseReportItem[] = [
  {
    id: "exp-01",
    expenseName: "Gloves & Masks",
    category: "Medical Supplies",
    amount: 800,
    date: "22 Apr 2025",
    purchasedBy: "James Carter",
    status: "Approved",
    paymentMethod: "PayPal",
  },
  {
    id: "exp-02",
    expenseName: "Microscope Parts",
    category: "Laboratory",
    amount: 930,
    date: "12 Apr 2025",
    purchasedBy: "Emily Johnson",
    status: "Pending",
    paymentMethod: "Debit Card",
  },
  {
    id: "exp-03",
    expenseName: "Thermometers",
    category: "Medical Supplies",
    amount: 850,
    date: "01 Apr 2025",
    purchasedBy: "Robert Mitchell",
    status: "Approved",
    paymentMethod: "Cheque",
  },
  {
    id: "exp-04",
    expenseName: "Disinfectant Supplies",
    category: "Cleaning Services",
    amount: 700,
    date: "05 Mar 2025",
    purchasedBy: "Sophia Miller",
    status: "Rejected",
    paymentMethod: "Cheque",
  },
  {
    id: "exp-05",
    expenseName: "IV Sets",
    category: "Medical Supplies",
    amount: 650,
    date: "20 Mar 2025",
    purchasedBy: "Daniel Anderson",
    status: "New",
    paymentMethod: "PayPal",
  },
  {
    id: "exp-06",
    expenseName: "Reagent Refill",
    category: "Laboratory",
    amount: 430,
    date: "01 Mar 2025",
    purchasedBy: "Olivia Davis",
    status: "Rejected",
    paymentMethod: "Debit Card",
  },
  {
    id: "exp-07",
    expenseName: "Syringes & Gauze",
    category: "Medical Supplies",
    amount: 300,
    date: "15 Feb 2025",
    purchasedBy: "Michael Thompson",
    status: "New",
    paymentMethod: "Cheque",
  },
  {
    id: "exp-08",
    expenseName: "Blood Collection Tubes",
    category: "Laboratory",
    amount: 450,
    date: "09 Feb 2025",
    purchasedBy: "Isabella Wilson",
    status: "Approved",
    paymentMethod: "PayPal",
  },
  {
    id: "exp-09",
    expenseName: "Bandages & Tapes",
    category: "Medical Supplies",
    amount: 570,
    date: "01 Feb 2025",
    purchasedBy: "Michael Trade",
    status: "New",
    paymentMethod: "Debit Card",
  },
  {
    id: "exp-10",
    expenseName: "Tissue Slides",
    category: "Laboratory",
    amount: 800,
    date: "12 Jan 2025",
    purchasedBy: "Ava Robinson",
    status: "Approved",
    paymentMethod: "Cheque",
  },
];

export const INITIAL_EXPENSE_KPIS: ExpenseReportKPICardData[] = [
  {
    title: "Total Expenses",
    amount: "$13,500",
    trendPercentage: "5.62%",
    isPositive: true,
    colorScheme: "primary",
    bgImage: widgetBg05,
  },
  {
    title: "Doctor Payouts",
    amount: "$4,500",
    trendPercentage: "11.4%",
    isPositive: true,
    colorScheme: "success",
    bgImage: widgetBg06,
  },
  {
    title: "Staff Salaries",
    amount: "$3,200",
    trendPercentage: "8.52%",
    isPositive: true,
    colorScheme: "warning",
    bgImage: widgetBg07,
  },
  {
    title: "Utilities & Rent",
    amount: "$2,000",
    trendPercentage: "7.45%",
    isPositive: false,
    colorScheme: "danger",
    bgImage: widgetBg08,
  },
];

export const EXPENSE_CATEGORIES = [
  "All",
  "Medical Supplies",
  "Laboratory",
  "Cleaning Services",
];

export const EXPENSE_PURCHASERS = [
  "All",
  "James Carter",
  "Emily Johnson",
  "Robert Mitchell",
  "Sophia Miller",
  "Daniel Anderson",
  "Olivia Davis",
  "Michael Thompson",
  "Isabella Wilson",
  "Michael Trade",
  "Ava Robinson",
  "James Allaire",
  "Esther Schmidt",
  "Judi Lenahan",
  "Robert Reid",
];

export const EXPENSE_STATUSES = ["All", "Approved", "Pending", "Rejected", "New"];
