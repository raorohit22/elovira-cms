/**
 * @file transaction.ts
 * @description Enterprise TypeScript domain models for Finance & Accounts - Transactions ledger.
 * Matches specifications from transactions.html.
 *
 * @module features/finance/transactions/types/transaction
 */

export type TransactionStatus = "Completed" | "Pending" | "Failed" | "Cancelled";

export type TransactionPaymentMethod =
  | "PayPal"
  | "Debit Card"
  | "Cheque"
  | "Credit Card"
  | "Bank Transfer"
  | "Cash";

export interface TransactionPatient {
  id: string;
  name: string;
  avatar: string;
  email?: string;
}

export interface TransactionItem {
  id: string;
  transactionId: string; // e.g. "#TNX0025"
  patient: TransactionPatient;
  description: string;
  paidDate: string;
  paymentMethod: TransactionPaymentMethod;
  amount: number;
  status: TransactionStatus;
}
