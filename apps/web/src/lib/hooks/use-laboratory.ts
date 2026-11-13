/**
 * @fileoverview Laboratory module hooks
 * @module lib/hooks/use-laboratory
 * @description React Query hooks for lab test orders and results.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

/** Lab test order */
export interface LabOrder {
  id: string;
  patientId: string;
  patientName?: string;
  doctorId: string;
  doctorName?: string;
  tests: LabTest[];
  priority: 'routine' | 'urgent' | 'stat';
  status: 'ordered' | 'sample-collected' | 'processing' | 'completed' | 'cancelled';
  notes?: string;
  tenantId: string;
  orderedAt: string;
  completedAt?: string;
}

/** Individual test within a lab order */
export interface LabTest {
  code: string;
  name: string;
  category: string;
  result?: string;
  normalRange?: string;
  unit?: string;
  status: 'pending' | 'completed' | 'abnormal';
}

export interface CreateLabOrderPayload {
  patientId: string;
  doctorId: string;
  tests: { code: string; name: string; category: string }[];
  priority?: string;
  notes?: string;
}

const LAB_KEY = ['lab-orders'] as const;

/** Fetch lab orders */
export function useLabOrders(patientId?: string) {
  const endpoint = patientId ? `/lab/orders?patientId=${patientId}` : '/lab/orders';
  return useQuery<LabOrder[]>({
    queryKey: [...LAB_KEY, { patientId }],
    queryFn: () => apiClient.get<LabOrder[]>(endpoint),
  });
}

/** Fetch single lab order */
export function useLabOrder(id: string) {
  return useQuery<LabOrder>({
    queryKey: [...LAB_KEY, id],
    queryFn: () => apiClient.get<LabOrder>(`/lab/orders/${id}`),
    enabled: !!id,
  });
}

/** Create a lab order */
export function useCreateLabOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateLabOrderPayload) =>
      apiClient.post<LabOrder>('/lab/orders', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: LAB_KEY }),
  });
}

/** Update lab test results */
export function useUpdateLabResults(orderId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (results: { code: string; result: string; status: string }[]) =>
      apiClient.patch<LabOrder>(`/lab/orders/${orderId}/results`, { results }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: LAB_KEY });
      qc.invalidateQueries({ queryKey: [...LAB_KEY, orderId] });
    },
  });
}
