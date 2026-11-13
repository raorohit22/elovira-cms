/**
 * @fileoverview Appointment management hooks
 * @module lib/hooks/use-appointments
 * @description React Query hooks for appointment CRUD and scheduling.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

/** Appointment entity */
export interface Appointment {
  id: string;
  patientId: string;
  patientName?: string;
  doctorId: string;
  doctorName?: string;
  departmentId?: string;
  date: string;
  startTime: string;
  endTime?: string;
  type: 'consultation' | 'follow-up' | 'emergency' | 'procedure';
  status: 'scheduled' | 'checked-in' | 'in-progress' | 'completed' | 'cancelled' | 'no-show';
  notes?: string;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

/** Payload for booking an appointment */
export interface CreateAppointmentPayload {
  patientId: string;
  doctorId: string;
  departmentId?: string;
  date: string;
  startTime: string;
  endTime?: string;
  type: string;
  notes?: string;
}

/** Payload for updating appointment status */
export interface UpdateAppointmentPayload {
  status?: string;
  notes?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
}

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

const APPTS_KEY = ['appointments'] as const;

/** Fetch paginated appointments */
export function useAppointments(page = 1, limit = 20, filters?: Record<string, string>) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (filters) {
    Object.entries(filters).forEach(([k, v]) => params.append(k, v));
  }

  return useQuery<PaginatedResponse<Appointment>>({
    queryKey: [...APPTS_KEY, { page, limit, ...filters }],
    queryFn: () => apiClient.get<PaginatedResponse<Appointment>>(`/appointments?${params}`),
  });
}

/** Fetch today's appointments */
export function useTodayAppointments() {
  const today = new Date().toISOString().split('T')[0];
  return useQuery<Appointment[]>({
    queryKey: [...APPTS_KEY, 'today'],
    queryFn: () => apiClient.get<Appointment[]>(`/appointments?date=${today}`),
  });
}

/** Fetch a single appointment by ID */
export function useAppointment(id: string) {
  return useQuery<Appointment>({
    queryKey: [...APPTS_KEY, id],
    queryFn: () => apiClient.get<Appointment>(`/appointments/${id}`),
    enabled: !!id,
  });
}

/** Fetch appointments for a specific doctor */
export function useDoctorAppointments(doctorId: string) {
  return useQuery<Appointment[]>({
    queryKey: [...APPTS_KEY, 'doctor', doctorId],
    queryFn: () => apiClient.get<Appointment[]>(`/appointments?doctorId=${doctorId}`),
    enabled: !!doctorId,
  });
}

/** Create a new appointment */
export function useCreateAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAppointmentPayload) =>
      apiClient.post<Appointment>('/appointments', payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: APPTS_KEY });
    },
  });
}

/** Update an appointment (status change, reschedule, etc.) */
export function useUpdateAppointment(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateAppointmentPayload) =>
      apiClient.patch<Appointment>(`/appointments/${id}`, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: APPTS_KEY });
    },
  });
}

/** Cancel an appointment */
export function useCancelAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiClient.patch<Appointment>(`/appointments/${id}`, { status: 'cancelled' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: APPTS_KEY });
    },
  });
}
