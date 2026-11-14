/**
 * @fileoverview Billing & invoicing hooks
 * @module lib/hooks/use-billing
 * @description React Query hooks for invoices, payments, and billing operations.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

/** Invoice entity */
export interface Invoice {
  id: string;
  invoiceNumber: string;
  patientId: string;
  patientName?: string;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  amountPaid: number;
  balance: number;
  status: 'draft' | 'submitted' | 'paid' | 'partially-paid' | 'overdue' | 'cancelled';
  dueDate?: string;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

/** Line item within an invoice */
export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
  category?: string;
}

export interface CreateInvoicePayload {
  patientId: string;
  items: Omit<InvoiceItem, 'total'>[];
  tax?: number;
  discount?: number;
  dueDate?: string;
  notes?: string;
}

export interface RecordPaymentPayload {
  invoiceId: string;
  amount: number;
  method: 'cash' | 'card' | 'bank-transfer' | 'insurance' | 'upi';
  reference?: string;
}

const BILLING_KEY = ['billing'] as const;

/** Fetch invoices across clinic */
export function useInvoices(page = 1, limit = 20, status?: string) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (status) params.append('status', status);
  return useQuery<{ data: Invoice[]; total: number } | Invoice[]>({
    queryKey: [...BILLING_KEY, 'invoices', { page, limit, status }],
    queryFn: () => apiClient.get(`/clinic/invoices?${params}`),
  });
}

/** Fetch single invoice */
export function useInvoice(id: string) {
  return useQuery<Invoice>({
    queryKey: [...BILLING_KEY, 'invoices', id],
    queryFn: () => apiClient.get<Invoice>(`/clinic/invoices/${id}`),
    enabled: !!id,
  });
}

/** Create a new invoice */
export function useCreateInvoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateInvoicePayload) =>
      apiClient.post<Invoice>('/billing/invoices', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: BILLING_KEY }),
  });
}

/** Record a payment against an invoice */
export function useRecordPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: RecordPaymentPayload) =>
      apiClient.post<void>('/billing/payments', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: BILLING_KEY }),
  });
}
