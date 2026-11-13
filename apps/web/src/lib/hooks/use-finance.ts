/**
 * @fileoverview Finance & payment hooks
 * @module lib/hooks/use-finance
 * @description React Query hooks for financial transactions, expenses, and reports.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

/** Transaction record */
export interface Transaction {
  id: string;
  type: 'income' | 'expense' | 'refund';
  amount: number;
  currency: string;
  category: string;
  description?: string;
  referenceId?: string;
  referenceType?: string;
  paymentMethod?: string;
  status: 'completed' | 'pending' | 'failed' | 'refunded';
  date: string;
  tenantId: string;
  createdAt: string;
}

/** Expense entry */
export interface Expense {
  id: string;
  category: string;
  description: string;
  amount: number;
  paidBy?: string;
  receipt?: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
  tenantId: string;
  createdAt: string;
}

/** Financial summary for reporting */
export interface FinancialSummary {
  totalIncome: number;
  totalExpenses: number;
  netProfit: number;
  pendingPayments: number;
  period: string;
}

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

const TRANSACTIONS_KEY = ['transactions'] as const;
const EXPENSES_KEY = ['expenses'] as const;

/** Fetch paginated transactions */
export function useTransactions(
  page = 1,
  limit = 20,
  filters?: { type?: string; status?: string; dateFrom?: string; dateTo?: string },
) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (filters) {
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params.append(k, v);
    });
  }

  return useQuery<PaginatedResponse<Transaction>>({
    queryKey: [...TRANSACTIONS_KEY, { page, limit, ...filters }],
    queryFn: () =>
      apiClient.get<PaginatedResponse<Transaction>>(
        `/transactions?${params}`,
      ),
  });
}

/** Fetch financial summary */
export function useFinancialSummary(period?: string) {
  return useQuery<FinancialSummary>({
    queryKey: ['financial-summary', period],
    queryFn: () =>
      apiClient.get<FinancialSummary>(
        `/reporting/financial-summary${period ? `?period=${period}` : ''}`,
      ),
  });
}

/** Fetch expenses */
export function useExpenses(page = 1, limit = 20) {
  return useQuery<PaginatedResponse<Expense>>({
    queryKey: [...EXPENSES_KEY, { page, limit }],
    queryFn: () =>
      apiClient.get<PaginatedResponse<Expense>>(
        `/expenses?page=${page}&limit=${limit}`,
      ),
  });
}

/** Create an expense */
export function useCreateExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (
      payload: Omit<Expense, 'id' | 'tenantId' | 'createdAt' | 'status'>,
    ) => apiClient.post<Expense>('/expenses', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: EXPENSES_KEY }),
  });
}

/** Record a payment */
export function useRecordTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (
      payload: Omit<Transaction, 'id' | 'tenantId' | 'createdAt'>,
    ) => apiClient.post<Transaction>('/transactions', payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: TRANSACTIONS_KEY }),
  });
}
