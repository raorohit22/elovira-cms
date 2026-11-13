/**
 * @fileoverview Doctor/Practitioner management hooks
 * @module lib/hooks/use-doctors
 * @description React Query hooks for doctor CRUD. Endpoints target /clinic/practitioners.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

/** Doctor/Practitioner entity */
export interface Doctor {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  specialization?: string;
  department?: string;
  licenseNumber?: string;
  status: 'active' | 'inactive' | 'on-leave';
  avatar?: string;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDoctorPayload {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  specialization?: string;
  department?: string;
  licenseNumber?: string;
}

export type UpdateDoctorPayload = Partial<CreateDoctorPayload>;

const DOCTORS_KEY = ['doctors'] as const;

/** Fetch list of practitioners */
export function useDoctors(page = 1, limit = 20, search?: string) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (search) params.append('q', search);

  return useQuery<Doctor[]>({
    queryKey: [...DOCTORS_KEY, { page, limit, search }],
    queryFn: () => apiClient.get<Doctor[]>(`/clinic/practitioners?${params}`),
  });
}

/** Fetch a single practitioner */
export function useDoctor(id: string) {
  return useQuery<Doctor>({
    queryKey: [...DOCTORS_KEY, id],
    queryFn: () => apiClient.get<Doctor>(`/clinic/practitioners/${id}`),
    enabled: !!id,
  });
}

/** Register a new practitioner */
export function useCreateDoctor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateDoctorPayload) =>
      apiClient.post<Doctor>('/clinic/practitioners', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: DOCTORS_KEY }),
  });
}
