/**
 * @fileoverview Finance, Income, Expenses, Transactions & Insurance Claims React Query Hooks
 * @module lib/hooks/use-finance
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface FinanceTransactionRecord {
  id: string;
  transactionId: string;
  patient: { id: string; name: string; avatar: string; email: string };
  description: string;
  paidDate: string;
  paymentMethod: string;
  amount: number;
  status: string;
}

export interface IncomeRecord {
  id: string;
  incomeName: string;
  category: string;
  amount: number;
  date: string;
  isoDate?: string;
  payerId?: string | null;
  payerName: string;
  payerEmail?: string | null;
  payerAvatar?: string | null;
  paymentMethod: string;
  status: string;
  notes?: string | null;
}

export interface ExpenseRecord {
  id: string;
  expense: string;
  category: string;
  amount: number;
  date: string;
  isoDate?: string;
  purchasedBy: string;
  paymentMethod: string;
  status: string;
  notes?: string | null;
}

export interface ExpenseCategoryRecord {
  id: string;
  name: string;
  description?: string;
  status: string;
}

export interface InsuranceClaimsResponse {
  items: Array<{
    id: string;
    claimNumber: string;
    patient: { id: string; name: string; avatar: string; email?: string; phone?: string };
    insurer: string;
    policyNumber: string;
    relatedInvoice: string;
    amount: number;
    submittedOn: string;
    status: 'Submitted' | 'Under Review' | 'Approved' | 'Rejected';
    diagnosis?: string | null;
  }>;
  overview: {
    submitted: number;
    underReview: number;
    approved: number;
    rejected: number;
    total: number;
  };
}

export interface ProfitLossStatement {
  year?: string;
  kpis?: Array<Record<string, unknown>>;
  incomeRows?: Array<{ category: string; months: number[]; total: number }>;
  expenseRows?: Array<{ category: string; months: number[]; total: number }>;
  monthlySummary?: Array<{ month: string; income: number; expense: number; net: number }>;
}

const FINANCE_KEY = ['clinic', 'finance'] as const;
const EXPENSES_KEY = ['clinic', 'expenses'] as const;

export function useFinanceTransactions() {
  return useQuery<FinanceTransactionRecord[]>({
    queryKey: [...FINANCE_KEY, 'transactions'],
    queryFn: () => apiClient.get<FinanceTransactionRecord[]>('/clinic/finance/transactions'),
  });
}

export function useIncomeRecords() {
  return useQuery<IncomeRecord[]>({
    queryKey: [...FINANCE_KEY, 'income'],
    queryFn: () => apiClient.get<IncomeRecord[]>('/clinic/finance/income'),
  });
}

export function useIncomeMutations() {
  const qc = useQueryClient();
  const inv = () => qc.invalidateQueries({ queryKey: FINANCE_KEY });
  return {
    createIncome: useMutation({
      mutationFn: (body: Partial<IncomeRecord>) => apiClient.post<IncomeRecord>('/clinic/finance/income', body),
      onSuccess: inv,
    }),
    updateIncome: useMutation({
      mutationFn: ({ id, ...body }: { id: string } & Partial<IncomeRecord>) =>
        apiClient.patch<IncomeRecord>(`/clinic/finance/income/${id}`, body),
      onSuccess: inv,
    }),
    deleteIncome: useMutation({
      mutationFn: (id: string) => apiClient.delete(`/clinic/finance/income/${id}`),
      onSuccess: inv,
    }),
  };
}

export function useClinicExpenses() {
  return useQuery<ExpenseRecord[]>({
    queryKey: [...EXPENSES_KEY],
    queryFn: () => apiClient.get<ExpenseRecord[]>('/clinic/expenses'),
  });
}

export function useExpenseCategories() {
  return useQuery<ExpenseCategoryRecord[]>({
    queryKey: [...EXPENSES_KEY, 'categories'],
    queryFn: () => apiClient.get<ExpenseCategoryRecord[]>('/clinic/expenses/categories'),
  });
}

export function useExpenseMutations() {
  const qc = useQueryClient();
  const inv = () => qc.invalidateQueries({ queryKey: EXPENSES_KEY });
  return {
    createExpense: useMutation({
      mutationFn: (body: Record<string, unknown>) => apiClient.post('/clinic/expenses', body),
      onSuccess: inv,
    }),
    updateExpense: useMutation({
      mutationFn: ({ id, ...body }: { id: string } & Record<string, unknown>) =>
        apiClient.patch(`/clinic/expenses/${id}`, body),
      onSuccess: inv,
    }),
    deleteExpense: useMutation({
      mutationFn: (id: string) => apiClient.delete(`/clinic/expenses/${id}`),
      onSuccess: inv,
    }),
    createCategory: useMutation({
      mutationFn: (body: { name: string; description?: string }) =>
        apiClient.post('/clinic/expenses/categories', body),
      onSuccess: inv,
    }),
    deleteCategory: useMutation({
      mutationFn: (id: string) => apiClient.delete(`/clinic/expenses/categories/${id}`),
      onSuccess: inv,
    }),
  };
}

export function useInsuranceClaims() {
  return useQuery<InsuranceClaimsResponse>({
    queryKey: [...FINANCE_KEY, 'insurance-claims'],
    queryFn: () => apiClient.get<InsuranceClaimsResponse>('/clinic/finance/insurance-claims'),
  });
}

export function useInsuranceClaimMutations() {
  const qc = useQueryClient();
  const inv = () => qc.invalidateQueries({ queryKey: [...FINANCE_KEY, 'insurance-claims'] });
  return {
    createClaim: useMutation({
      mutationFn: (body: Record<string, unknown>) => apiClient.post('/clinic/finance/insurance-claims', body),
      onSuccess: inv,
    }),
    updateClaimStatus: useMutation({
      mutationFn: ({ id, status }: { id: string; status: string }) =>
        apiClient.patch(`/clinic/finance/insurance-claims/${id}`, { status }),
      onSuccess: inv,
    }),
  };
}

export function useProfitLossReport(year = '2026') {
  return useQuery<ProfitLossStatement>({
    queryKey: [...FINANCE_KEY, 'profit-loss', year],
    queryFn: () => apiClient.get<ProfitLossStatement>(`/clinic/finance/profit-loss?year=${encodeURIComponent(year)}`),
  });
}

export function useExpenseAnalyticsReport() {
  return useQuery<Record<string, unknown>>({
    queryKey: [...FINANCE_KEY, 'expense-report'],
    queryFn: () => apiClient.get<Record<string, unknown>>('/clinic/finance/expense-report'),
  });
}

export function useIncomeAnalyticsReport() {
  return useQuery<Record<string, unknown>>({
    queryKey: [...FINANCE_KEY, 'income-report'],
    queryFn: () => apiClient.get<Record<string, unknown>>('/clinic/finance/income-report'),
  });
}
