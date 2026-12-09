/**
 * @fileoverview Appointment management hooks
 * @module lib/hooks/use-appointments
 * @description React Query hooks aligned with `/clinic/appointments`.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface Appointment {
  id: string;
  appointmentNumber: string;
  patientId: string;
  patientName?: string;
  practitionerId: string;
  doctorId: string;
  doctorName?: string;
  doctorSpecialty?: string;
  branchId: string;
  appointmentType: string;
  type: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  status: string;
  reason?: string;
  notes?: string;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAppointmentPayload {
  patientId: string;
  practitionerId: string;
  branchId?: string;
  appointmentType?: string;
  startTime: string;
  durationMinutes?: number;
  reason?: string;
}

export interface UpdateAppointmentPayload {
  practitionerId?: string;
  branchId?: string;
  appointmentType?: string;
  startTime?: string;
  durationMinutes?: number;
  status?: string;
  reason?: string;
  notes?: string;
}

const APPTS_KEY = ['appointments'] as const;

interface ApiAppointmentRow {
  id: string;
  appointmentNumber: string;
  patientId: string;
  patientName?: string;
  practitionerId: string;
  doctorName?: string;
  doctorSpecialty?: string;
  branchId: string;
  appointmentType: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  status: string;
  reason?: string;
  notes?: string;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

function adaptAppointment(a: ApiAppointmentRow): Appointment {
  return {
    ...a,
    doctorId: a.practitionerId,
    type: a.appointmentType,
  };
}

export function useAppointments(page = 1, limit = 50, filters?: Record<string, string>) {
  const params = new URLSearchParams();
  if (filters) {
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params.append(k === 'doctorId' ? 'practitionerId' : k, v);
    });
  }
  const qs = params.toString();

  return useQuery<Appointment[]>({
    queryKey: [...APPTS_KEY, { page, limit, ...filters }],
    queryFn: async () => {
      const list = (await apiClient.get<ApiAppointmentRow[]>(`/clinic/appointments${qs ? `?${qs}` : ''}`)).map(
        adaptAppointment,
      );
      const start = (page - 1) * limit;
      return list.slice(start, start + limit);
    },
  });
}

export function useTodayAppointments() {
  const today = new Date().toISOString().split('T')[0];
  return useQuery<Appointment[]>({
    queryKey: [...APPTS_KEY, 'today'],
    queryFn: async () =>
      (await apiClient.get<ApiAppointmentRow[]>(`/clinic/appointments?date=${today}`)).map(adaptAppointment),
  });
}

export function useAppointment(id: string) {
  return useQuery<Appointment>({
    queryKey: [...APPTS_KEY, id],
    queryFn: async () => adaptAppointment(await apiClient.get<ApiAppointmentRow>(`/clinic/appointments/${id}`)),
    enabled: !!id,
  });
}

export function useDoctorAppointments(practitionerId: string) {
  return useQuery<Appointment[]>({
    queryKey: [...APPTS_KEY, 'doctor', practitionerId],
    queryFn: async () =>
      (
        await apiClient.get<ApiAppointmentRow[]>(
          `/clinic/appointments?practitionerId=${encodeURIComponent(practitionerId)}`,
        )
      ).map(adaptAppointment),
    enabled: !!practitionerId,
  });
}

export function useCreateAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAppointmentPayload) =>
      apiClient.post<ApiAppointmentRow>('/clinic/appointments', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: APPTS_KEY }),
  });
}

export function useUpdateAppointment(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateAppointmentPayload) =>
      apiClient.patch<ApiAppointmentRow>(`/clinic/appointments/${id}`, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: APPTS_KEY });
      qc.invalidateQueries({ queryKey: [...APPTS_KEY, id] });
    },
  });
}

export function useUpdateAppointmentById() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }: UpdateAppointmentPayload & { id: string }) =>
      apiClient.patch<ApiAppointmentRow>(`/clinic/appointments/${id}`, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: APPTS_KEY });
    },
  });
}

export function useCancelAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: string | { id: string; reason?: string }) => {
      const targetId = typeof input === 'string' ? input : input.id;
      const body = typeof input === 'string' ? {} : { reason: input.reason || 'Cancelled by clinic' };
      return apiClient.post<{ success: boolean }>(`/clinic/appointments/${targetId}/cancel`, body);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: APPTS_KEY }),
  });
}
