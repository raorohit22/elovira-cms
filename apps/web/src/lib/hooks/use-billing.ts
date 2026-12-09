/**
 * @fileoverview Billing, Accounting GL, Regional Tax & Service Packages Hooks
 * @module lib/hooks/use-billing
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface InvoiceItem {
  itemType?: string;
  itemCode?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total?: number;
  amount?: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  patientId: string;
  patientName?: string;
  patientMrn?: string;
  items?: InvoiceItem[];
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  status: string;
  dueDate?: string;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateInvoicePayload {
  patientId: string;
  encounterId?: string;
  items: Array<{
    itemType: string;
    itemCode: string;
    description: string;
    quantity: number;
    unitPrice: number;
  }>;
  discountAmount?: number;
  taxAmount?: number;
  countryCode?: string;
  fromState?: string;
  toState?: string;
  hsnSacCode?: string;
  dueDate?: string;
}

export interface RecordPaymentPayload {
  invoiceId: string;
  amount: number;
  paymentMethod: 'CASH' | 'CREDIT_CARD' | 'DEBIT_CARD' | 'MOBILE_MONEY' | 'INSURANCE' | 'UPI' | 'OTHER';
  transactionReference?: string;
  notes?: string;
}

export interface RegionalTaxRule {
  id: string;
  ruleName: string;
  countryCode: string;
  taxType: string;
  rate: number;
  isInterState: boolean;
  isReverseCharge: boolean;
  hsnSacCode?: string | null;
  createdAt: string;
}

export interface AccountingAccount {
  id: string;
  accountNumber: string;
  accountName: string;
  rootType: string;
  balance: number;
}

export interface TrialBalanceReport {
  fiscalYearId: string;
  totalDebits: number;
  totalCredits: number;
  isBalanced: boolean;
  accounts: Array<{
    accountId: string;
    accountNumber: string;
    accountName: string;
    rootType: string;
    totalDebit: number;
    totalCredit: number;
    netBalance: number;
  }>;
}

export interface ServicePackage {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  category: string;
  specialty: string;
  validityDays: number;
  basePrice: number;
  packagePrice: number;
  taxRate: number;
  finalPrice: number;
  status: string;
  inclusions: Array<{ itemType: string; itemCode: string; itemName: string; quantity: number }>;
}

const BILLING_KEY = ['billing'] as const;

export function useInvoices(page = 1, limit = 100, status?: string) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (status) params.append('status', status);
  return useQuery<{ data: Invoice[]; total: number } | Invoice[]>({
    queryKey: [...BILLING_KEY, 'invoices', { page, limit, status }],
    queryFn: () => apiClient.get(`/clinic/invoices?${params}`),
  });
}

export function useInvoice(id: string) {
  return useQuery<Invoice>({
    queryKey: [...BILLING_KEY, 'invoices', id],
    queryFn: () => apiClient.get<Invoice>(`/clinic/invoices/${id}`),
    enabled: !!id,
  });
}

export function useCreateInvoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateInvoicePayload) =>
      apiClient.post<Invoice>('/clinic/invoices', payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BILLING_KEY });
      qc.invalidateQueries({ queryKey: ['accounting'] });
      qc.invalidateQueries({ queryKey: ['finance'] });
    },
  });
}

export function useRecordPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ invoiceId, ...body }: RecordPaymentPayload) =>
      apiClient.post<void>(`/clinic/invoices/${invoiceId}/payments`, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BILLING_KEY });
      qc.invalidateQueries({ queryKey: ['accounting'] });
      qc.invalidateQueries({ queryKey: ['clinic', 'finance', 'transactions'] });
    },
  });
}

export function useTaxRules(countryCode?: string) {
  return useQuery<RegionalTaxRule[]>({
    queryKey: ['regional', 'tax-rules', countryCode],
    queryFn: () =>
      apiClient.get<RegionalTaxRule[]>(
        countryCode ? `/regional/tax-rules?countryCode=${countryCode}` : '/regional/tax-rules',
      ),
  });
}

export function useAccountingTrialBalance() {
  return useQuery<TrialBalanceReport | null>({
    queryKey: ['accounting', 'trial-balance'],
    queryFn: async () => {
      const years = await apiClient.get<Array<{ id: string }>>('/accounting/fiscal-years');
      if (!years || years.length === 0) return null;
      return apiClient.get<TrialBalanceReport>(`/accounting/reports/trial-balance?fiscalYearId=${years[0].id}`);
    },
  });
}

export function useJournalEntries() {
  return useQuery<Array<{ id: string; voucherNo: string; postingDate: string; totalDebit: number; totalCredit: number; status: string; userRemark?: string | null }>>({
    queryKey: ['accounting', 'journal-entries'],
    queryFn: () => apiClient.get('/accounting/journal-entries'),
  });
}

export function useServicePackages() {
  return useQuery<ServicePackage[]>({
    queryKey: ['clinic-packages'],
    queryFn: () => apiClient.get<ServicePackage[]>('/clinic/packages'),
  });
}
