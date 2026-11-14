/**
 * @fileoverview Laboratory module hooks
 * @module lib/hooks/use-laboratory
 * @description React Query hooks for lab test orders, results, and verification.
 * Endpoints target /clinic/encounters/:id/lab-orders, /clinic/lab-orders/*, /clinic/patients/:id/lab-orders.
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
  encounterId: string;
  tests: { code: string; name: string; category: string }[];
  priority?: string;
  notes?: string;
}

const LAB_KEY = ['lab-orders'] as const;

/** Fetch lab orders across clinic or for a specific patient */
export function useLabOrders(patientId?: string) {
  return useQuery<LabOrder[]>({
    queryKey: [...LAB_KEY, { patientId }],
    queryFn: () =>
      patientId
        ? apiClient.get<LabOrder[]>(`/clinic/patients/${patientId}/lab-orders`)
        : apiClient.get<LabOrder[]>('/clinic/lab/orders'),
  });
}

/** Fetch diagnostic laboratory tests catalogue */
export function useLabTests() {
  return useQuery<LabTest[]>({
    queryKey: ['lab-tests'],
    queryFn: () => apiClient.get<LabTest[]>('/clinic/lab/tests'),
  });
}

/** Create a lab order for an encounter */
export function useCreateLabOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateLabOrderPayload) =>
      apiClient.post<LabOrder>(
        `/clinic/encounters/${payload.encounterId}/lab-orders`,
        payload,
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: LAB_KEY }),
  });
}

/** Submit lab test results */
export function useSubmitLabResult() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { labOrderId: string; results: Record<string, unknown> }) =>
      apiClient.post(`/clinic/lab-orders/${payload.labOrderId}/result`, payload.results),
    onSuccess: () => qc.invalidateQueries({ queryKey: LAB_KEY }),
  });
}

/** Verify lab test results */
export function useVerifyLabResult() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (labOrderId: string) =>
      apiClient.post(`/clinic/lab-orders/${labOrderId}/verify`, {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: LAB_KEY }),
  });
}
