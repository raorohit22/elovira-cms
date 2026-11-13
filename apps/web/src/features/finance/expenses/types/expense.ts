/**
 * @file expense.ts
 * @description Enterprise TypeScript domain models for Finance & Accounts - Expenses module.
 * Matches specifications from expenses.html and expense-category.html.
 *
 * @module features/finance/expenses/types/expense
 */

export type ExpenseStatus = "Approved" | "Pending" | "Rejected" | "New";

export type PaymentMethod =
  | "PayPal"
  | "Debit Card"
  | "Cheque"
  | "Cash"
  | "Bank Transfer";

export interface ExpensePurchaser {
  id: string;
  name: string;
  avatar: string;
  role?: string;
  email?: string;
}

export interface ExpenseItem {
  id: string;
  expenseName: string;
  category: string;
  amount: number;
  date: string;
  purchasedBy: ExpensePurchaser;
  paymentMethod: PaymentMethod;
  status: ExpenseStatus;
}

export interface ExpenseFormData {
  expenseName: string;
  category: string;
  amount: number;
  date: string;
  purchasedById: string;
  paymentMethod: PaymentMethod;
  status: ExpenseStatus;
}

export type CategoryStatus = "Active" | "Inactive";

export interface ExpenseCategory {
  id: string;
  name: string;
  status: CategoryStatus;
}

export interface ExpenseCategoryFormData {
  name: string;
  status: CategoryStatus;
}
