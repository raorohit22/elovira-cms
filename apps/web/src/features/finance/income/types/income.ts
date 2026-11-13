/**
 * @file income.ts
 * @description Enterprise TypeScript domain models for Finance & Accounts - Income module.
 * Matches specifications from income.html.
 *
 * @module features/finance/income/types/income
 */

export type IncomeStatus = "Received" | "Pending" | "Failed";

export type IncomePaymentMethod =
  | "PayPal"
  | "Debit Card"
  | "Cheque"
  | "Cash"
  | "Bank Transfer";

export interface IncomePayer {
  id: string;
  name: string;
  avatar: string;
  email?: string;
  role?: string;
}

export interface IncomeItem {
  id: string;
  incomeName: string;
  amount: number;
  date: string;
  receivedFrom: IncomePayer;
  paymentMethod: IncomePaymentMethod;
  status: IncomeStatus;
}

export interface IncomeFormData {
  incomeName: string;
  amount: number;
  date: string;
  receivedFromId: string;
  paymentMethod: IncomePaymentMethod;
  status: IncomeStatus;
}
