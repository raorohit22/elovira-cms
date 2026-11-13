/**
 * @fileoverview Queue management hooks
 * @module lib/hooks/use-queue
 * @description React Query hooks for patient queue and token management (receptionist workflow).
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

/** Queue token entry */
export interface QueueToken {
  id: string;
  tokenNumber: string;
  patientId: string;
  patientName: string;
  doctorId?: string;
  doctorName?: string;
  departmentId?: string;
  departmentName?: string;
  priority: 'normal' | 'urgent' | 'emergency';
  status: 'waiting' | 'serving' | 'served' | 'skipped' | 'cancelled';
  checkInTime: string;
  servedAt?: string;
  estimatedWaitMinutes?: number;
  notes?: string;
}

/** Payload for generating a queue token */
export interface GenerateTokenPayload {
  patientId: string;
  doctorId?: string;
  departmentId?: string;
  priority?: 'normal' | 'urgent' | 'emergency';
  notes?: string;
}

const QUEUE_KEY = ['queue'] as const;

/** Fetch the live queue list */
export function useQueue(
  filters?: { status?: string; departmentId?: string; doctorId?: string },
) {
  const params = new URLSearchParams();
  if (filters?.status) params.append('status', filters.status);
  if (filters?.departmentId)
    params.append('departmentId', filters.departmentId);
  if (filters?.doctorId) params.append('doctorId', filters.doctorId);

  const qs = params.toString();
  return useQuery<QueueToken[]>({
    queryKey: [...QUEUE_KEY, filters],
    queryFn: () =>
      apiClient.get<QueueToken[]>(`/queue${qs ? `?${qs}` : ''}`),
    refetchInterval: 15_000, // Auto-refresh every 15s for live queue
  });
}

/** Fetch the current waiting count */
export function useQueueStats() {
  return useQuery<{
    totalWaiting: number;
    totalServing: number;
    averageWaitMinutes: number;
  }>({
    queryKey: [...QUEUE_KEY, 'stats'],
    queryFn: () => apiClient.get('/queue/stats'),
    refetchInterval: 15_000,
  });
}

/** Generate a new queue token */
export function useGenerateToken() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: GenerateTokenPayload) =>
      apiClient.post<QueueToken>('/queue/generate', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUEUE_KEY }),
  });
}

/** Call the next patient (mark as serving) */
export function useCallNextPatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (tokenId: string) =>
      apiClient.patch<QueueToken>(`/queue/${tokenId}/call`, {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUEUE_KEY }),
  });
}

/** Mark a token as served */
export function useMarkServed() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (tokenId: string) =>
      apiClient.patch<QueueToken>(`/queue/${tokenId}/served`, {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUEUE_KEY }),
  });
}

/** Skip a token */
export function useSkipToken() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (tokenId: string) =>
      apiClient.patch<QueueToken>(`/queue/${tokenId}/skip`, {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUEUE_KEY }),
  });
}

/** Cancel a token */
export function useCancelToken() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (tokenId: string) =>
      apiClient.patch<QueueToken>(`/queue/${tokenId}/cancel`, {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUEUE_KEY }),
  });
}
