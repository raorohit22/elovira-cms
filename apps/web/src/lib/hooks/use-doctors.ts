/**
 * @fileoverview Doctor management hooks
 * @module lib/hooks/use-doctors
 * @description React Query hooks for doctor data operations.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

/** Doctor entity */
export interface Doctor {
  id: string;
  fullName: string;
  email?: string;
  phone?: string;
  specialization: string;
  departmentId?: string;
  departmentName?: string;
  qualification?: string;
  licenseNumber?: string;
  experience?: number;
  consultationFee?: number;
  status: 'active' | 'inactive' | 'on-leave';
  avatar?: string;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDoctorPayload {
  fullName: string;
  email?: string;
  phone?: string;
  specialization: string;
  departmentId?: string;
  qualification?: string;
  licenseNumber?: string;
  experience?: number;
  consultationFee?: number;
}

export type UpdateDoctorPayload = Partial<CreateDoctorPayload> & { status?: string };

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

const DOCTORS_KEY = ['doctors'] as const;

/** Fetch all doctors */
export function useDoctors(page = 1, limit = 50) {
  return useQuery<PaginatedResponse<Doctor>>({
    queryKey: [...DOCTORS_KEY, { page, limit }],
    queryFn: () => apiClient.get<PaginatedResponse<Doctor>>(`/doctors?page=${page}&limit=${limit}`),
  });
}

/** Fetch single doctor by ID */
export function useDoctor(id: string) {
  return useQuery<Doctor>({
    queryKey: [...DOCTORS_KEY, id],
    queryFn: () => apiClient.get<Doctor>(`/doctors/${id}`),
    enabled: !!id,
  });
}

/** Create a doctor */
export function useCreateDoctor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateDoctorPayload) =>
      apiClient.post<Doctor>('/doctors', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: DOCTORS_KEY }),
  });
}

/** Update a doctor */
export function useUpdateDoctor(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateDoctorPayload) =>
      apiClient.patch<Doctor>(`/doctors/${id}`, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: DOCTORS_KEY });
      qc.invalidateQueries({ queryKey: [...DOCTORS_KEY, id] });
    },
  });
}
