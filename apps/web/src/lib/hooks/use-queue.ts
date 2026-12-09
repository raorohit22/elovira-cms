/**
 * @fileoverview Queue management hooks
 * @module lib/hooks/use-queue
 * @description React Query hooks for live patient queue and token management (`/clinic/queue`).
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

/** Normalized queue token entry matching Clinic QueueController output. */
export interface QueueToken {
  id: string;
  tokenNumber: string;
  patientId: string;
  patientName: string;
  patientPhone?: string;
  practitionerId: string;
  doctorId?: string;
  doctorName?: string;
  doctorSpecialty?: string;
  roomNumber?: string;
  priority: 'normal' | 'urgent' | 'emergency';
  status: 'waiting' | 'serving' | 'served' | 'skipped' | 'cancelled';
  rawStatus: string;
  checkInTime: string;
  calledTime?: string;
  servedAt?: string;
}

/** Payload for checking in and allocating a queue token. */
export interface GenerateTokenPayload {
  patientId: string;
  practitionerId?: string;
  doctorId?: string;
  appointmentId?: string;
  branchId?: string;
  priority?: 'NORMAL' | 'URGENT' | 'EMERGENCY' | 'normal' | 'urgent' | 'emergency';
  roomNumber?: string;
}

interface ApiQueueRow {
  id: string;
  tokenNumber: string;
  patientId: string;
  patientName?: string;
  patientPhone?: string;
  practitionerId: string;
  doctorName?: string;
  doctorSpecialty?: string;
  roomNumber?: string;
  priority: string;
  status: string;
  checkInTime: string;
  calledTime?: string;
  completedTime?: string;
}

function normalizeQueueStatus(status: string): QueueToken['status'] {
  switch (status.toUpperCase()) {
    case 'CALLED':
    case 'IN_CONSULTATION':
      return 'serving';
    case 'COMPLETED':
      return 'served';
    case 'SKIPPED':
      return 'skipped';
    case 'CANCELLED':
      return 'cancelled';
    default:
      return 'waiting';
  }
}

function adaptQueueRow(row: ApiQueueRow): QueueToken {
  const prio = row.priority.toLowerCase();
  const priority: QueueToken['priority'] =
    prio === 'emergency' ? 'emergency' : prio === 'urgent' ? 'urgent' : 'normal';
  return {
    id: row.id,
    tokenNumber: row.tokenNumber,
    patientId: row.patientId,
    patientName: row.patientName || 'Registered Patient',
    patientPhone: row.patientPhone,
    practitionerId: row.practitionerId,
    doctorId: row.practitionerId,
    doctorName: row.doctorName,
    doctorSpecialty: row.doctorSpecialty,
    roomNumber: row.roomNumber,
    priority,
    status: normalizeQueueStatus(row.status),
    rawStatus: row.status,
    checkInTime: row.checkInTime,
    calledTime: row.calledTime,
    servedAt: row.completedTime,
  };
}

const QUEUE_KEY = ['clinic', 'queue'] as const;

/** Fetch active live queue list from `/clinic/queue`. */
export function useQueue(filters?: { status?: string; doctorId?: string; practitionerId?: string }) {
  const pracId = filters?.practitionerId || filters?.doctorId;
  const params = new URLSearchParams();
  if (pracId) params.append('practitionerId', pracId);
  const qs = params.toString();

  return useQuery<QueueToken[]>({
    queryKey: [...QUEUE_KEY, filters],
    queryFn: async () => {
      const rows = await apiClient.get<ApiQueueRow[]>(`/clinic/queue${qs ? `?${qs}` : ''}`);
      const adapted = rows.map(adaptQueueRow);
      if (filters?.status) {
        return adapted.filter((item) => item.status === filters.status);
      }
      return adapted;
    },
    refetchInterval: 15_000,
  });
}

/** Fetch live waiting room statistics from `/clinic/queue/stats`. */
export function useQueueStats() {
  return useQuery<{
    totalWaiting: number;
    totalServing: number;
    averageWaitMinutes: number;
  }>({
    queryKey: [...QUEUE_KEY, 'stats'],
    queryFn: () => apiClient.get('/clinic/queue/stats'),
    refetchInterval: 15_000,
  });
}

/** Check in patient and allocate a sequential queue token (`POST /clinic/queue/check-in`). */
export function useGenerateToken() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: GenerateTokenPayload) =>
      apiClient.post<ApiQueueRow>('/clinic/queue/check-in', {
        patientId: payload.patientId,
        practitionerId: payload.practitionerId || payload.doctorId || '',
        appointmentId: payload.appointmentId,
        branchId: payload.branchId,
        priority: (payload.priority || 'NORMAL').toUpperCase(),
        roomNumber: payload.roomNumber,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUEUE_KEY }),
  });
}

/** Transition queue token to `CALLED` (`POST /clinic/queue/:id/call`). */
export function useCallNextPatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (tokenId: string) =>
      apiClient.post<{ success: boolean }>(`/clinic/queue/${tokenId}/call`, {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUEUE_KEY }),
  });
}

/** Transition queue token to `IN_CONSULTATION` (`POST /clinic/queue/:id/serve`). */
export function useMarkServed() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (tokenId: string) =>
      apiClient.post<{ success: boolean }>(`/clinic/queue/${tokenId}/serve`, {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUEUE_KEY }),
  });
}

/** Skip a queue token (`POST /clinic/queue/:id/skip`). */
export function useSkipToken() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (tokenId: string) =>
      apiClient.post<{ success: boolean }>(`/clinic/queue/${tokenId}/skip`, {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUEUE_KEY }),
  });
}

/** Cancel a queue token (`POST /clinic/queue/:id/cancel`). */
export function useCancelToken() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (tokenId: string) =>
      apiClient.post<{ success: boolean }>(`/clinic/queue/${tokenId}/cancel`, {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUEUE_KEY }),
  });
}
