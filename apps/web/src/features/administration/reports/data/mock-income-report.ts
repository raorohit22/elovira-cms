/**
 * @file mock-income-report.ts
 * @description Standardized initial dataset and KPI statistics for Income Report matching income-report.html.
 *
 * Implements:
 * - 10 authentic income transactions with source role, amount, date, payer, and method
 * - Top-level summary metrics (Total Clinic Income, Doctor Fees, Medicine Sales, Lab Revenue)
 * - Reference lists for filter controls
 *
 * @module features/administration/reports/data/mock-income-report
 */

import type {
  IncomeReportItem,
  IncomeReportKPICardData,
} from "../types/income-report";

export const INITIAL_INCOME_REPORT_ITEMS: IncomeReportItem[] = [
  {
    id: "inc-01",
    incomeSource: "Nurse",
    amount: 800,
    date: "22 Apr 2025",
    receivedFrom: "James Carter",
    paymentMethod: "PayPal",
    status: "Received",
  },
  {
    id: "inc-02",
    incomeSource: "Pharmacist",
    amount: 930,
    date: "12 Apr 2025",
    receivedFrom: "Emily Johnson",
    paymentMethod: "Debit Card",
    status: "Pending",
  },
  {
    id: "inc-03",
    incomeSource: "Receptionist",
    amount: 850,
    date: "01 Apr 2025",
    receivedFrom: "Robert Mitchell",
    paymentMethod: "Cheque",
    status: "Received",
  },
  {
    id: "inc-04",
    incomeSource: "Technician",
    amount: 700,
    date: "05 Mar 2025",
    receivedFrom: "Sophia Miller",
    paymentMethod: "Cheque",
    status: "Received",
  },
  {
    id: "inc-05",
    incomeSource: "Medical Assistant",
    amount: 650,
    date: "20 Mar 2025",
    receivedFrom: "Daniel Anderson",
    paymentMethod: "PayPal",
    status: "Pending",
  },
  {
    id: "inc-06",
    incomeSource: "Phlebotomist",
    amount: 430,
    date: "01 Mar 2025",
    receivedFrom: "Olivia Davis",
    paymentMethod: "Debit Card",
    status: "Received",
  },
  {
    id: "inc-07",
    incomeSource: "Dialysis Technician",
    amount: 300,
    date: "15 Feb 2025",
    receivedFrom: "Michael Thompson",
    paymentMethod: "Cheque",
    status: "Received",
  },
  {
    id: "inc-08",
    incomeSource: "Medical Coder",
    amount: 450,
    date: "09 Feb 2025",
    receivedFrom: "Isabella Wilson",
    paymentMethod: "PayPal",
    status: "Pending",
  },
  {
    id: "inc-09",
    incomeSource: "Chiropractor",
    amount: 570,
    date: "01 Feb 2025",
    receivedFrom: "Michael Trade",
    paymentMethod: "Debit Card",
    status: "Received",
  },
  {
    id: "inc-10",
    incomeSource: "Acupuncturist",
    amount: 800,
    date: "12 Jan 2025",
    receivedFrom: "Ava Robinson",
    paymentMethod: "Cheque",
    status: "Received",
  },
];

export const INITIAL_INCOME_KPIS: IncomeReportKPICardData[] = [
  {
    title: "Total Clinic Income",
    amount: "$18,750",
    progress: 75,
    trendPercentage: "5.62%",
    isPositive: true,
    colorScheme: "primary",
  },
  {
    title: "Doctor Fees Collected",
    amount: "$7,000",
    progress: 75,
    trendPercentage: "11.4%",
    isPositive: true,
    colorScheme: "success",
  },
  {
    title: "Medicine Sales",
    amount: "$6,250",
    progress: 75,
    trendPercentage: "8.52%",
    isPositive: true,
    colorScheme: "warning",
  },
  {
    title: "Lab Revenue",
    amount: "$5,500",
    progress: 25,
    trendPercentage: "7.45%",
    isPositive: false,
    colorScheme: "danger",
  },
];

export const PAYER_OPTIONS = [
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
  "Alberto Ripley",
  "Susan Babin",
  "Martin Lisa",
  "Stella Mary",
  "Carol Lam",
];

export const PAYMENT_METHOD_OPTIONS = [
  "All",
  "PayPal",
  "Debit Card",
  "Cheque",
  "Cash",
];

export const STATUS_OPTIONS = ["All", "Received", "Pending"];
