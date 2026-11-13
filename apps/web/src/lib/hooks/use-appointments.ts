/**
 * @fileoverview Appointment management hooks
 * @module lib/hooks/use-appointments
 * @description React Query hooks for appointment CRUD and scheduling.
 * Endpoints target the clinic app at /clinic/appointments.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

/** Appointment entity returned by the backend */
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
  practitionerId: string;
  date: string;
  startTime: string;
  endTime?: string;
  type?: string;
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

const APPTS_KEY = ['appointments'] as const;

/** Fetch all appointments from the clinic module */
export function useAppointments(page = 1, limit = 20, filters?: Record<string, string>) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (filters) {
    Object.entries(filters).forEach(([k, v]) => params.append(k, v));
  }

  return useQuery<Appointment[]>({
    queryKey: [...APPTS_KEY, { page, limit, ...filters }],
    queryFn: () => apiClient.get<Appointment[]>(`/clinic/appointments?${params}`),
  });
}

/** Fetch today's appointments */
export function useTodayAppointments() {
  const today = new Date().toISOString().split('T')[0];
  return useQuery<Appointment[]>({
    queryKey: [...APPTS_KEY, 'today'],
    queryFn: () => apiClient.get<Appointment[]>(`/clinic/appointments?date=${today}`),
  });
}

/** Fetch a single appointment by ID */
export function useAppointment(id: string) {
  return useQuery<Appointment>({
    queryKey: [...APPTS_KEY, id],
    queryFn: () => apiClient.get<Appointment>(`/clinic/appointments/${id}`),
    enabled: !!id,
  });
}

/** Fetch appointments for a specific doctor */
export function useDoctorAppointments(doctorId: string) {
  return useQuery<Appointment[]>({
    queryKey: [...APPTS_KEY, 'doctor', doctorId],
    queryFn: () => apiClient.get<Appointment[]>(`/clinic/appointments?doctorId=${doctorId}`),
    enabled: !!doctorId,
  });
}

/** Create a new appointment */
export function useCreateAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAppointmentPayload) =>
      apiClient.post<Appointment>('/clinic/appointments', payload),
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
      apiClient.post<Appointment>(`/clinic/appointments/${id}/cancel`, {}),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: APPTS_KEY });
    },
  });
}
