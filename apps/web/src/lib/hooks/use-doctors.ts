/**
 * @fileoverview Doctor/Practitioner management hooks
 * @module lib/hooks/use-doctors
 * @description React Query hooks aligned with `/clinic/practitioners`.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface Doctor {
  id: string;
  tenantId: string;
  licenseNumber: string;
  firstName: string;
  lastName: string;
  specialty: string;
  specialization?: string;
  phone?: string;
  email?: string;
  consultationFee: number;
  defaultBranchId?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDoctorPayload {
  licenseNumber: string;
  firstName: string;
  lastName: string;
  specialty: string;
  phone?: string;
  email?: string;
  consultationFee?: number;
  defaultBranchId?: string;
}

export type UpdateDoctorPayload = Partial<CreateDoctorPayload> & { isActive?: boolean };

const DOCTORS_KEY = ['doctors'] as const;

function adaptDoctor(doc: Doctor): Doctor {
  return {
    ...doc,
    specialization: doc.specialization || doc.specialty,
  };
}

export function useDoctors(page = 1, limit = 50, search?: string) {
  return useQuery<Doctor[]>({
    queryKey: [...DOCTORS_KEY, { page, limit, search }],
    queryFn: async () => {
      const list = (await apiClient.get<Doctor[]>('/clinic/practitioners')).map(adaptDoctor);
      const q = search?.trim().toLowerCase();
      const filtered = q
        ? list.filter(
            (d) =>
              `${d.firstName} ${d.lastName}`.toLowerCase().includes(q) ||
              d.specialty.toLowerCase().includes(q) ||
              d.licenseNumber.toLowerCase().includes(q),
          )
        : list;
      const start = (page - 1) * limit;
      return filtered.slice(start, start + limit);
    },
  });
}

export function useDoctor(id: string) {
  return useQuery<Doctor>({
    queryKey: [...DOCTORS_KEY, id],
    queryFn: async () => adaptDoctor(await apiClient.get<Doctor>(`/clinic/practitioners/${id}`)),
    enabled: !!id,
  });
}

export function useCreateDoctor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateDoctorPayload) =>
      apiClient.post<Doctor>('/clinic/practitioners', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: DOCTORS_KEY }),
  });
}

export function useUpdateDoctor(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateDoctorPayload) =>
      apiClient.patch<Doctor>(`/clinic/practitioners/${id}`, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: DOCTORS_KEY });
      qc.invalidateQueries({ queryKey: [...DOCTORS_KEY, id] });
    },
  });
}

export function useDeleteDoctor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiClient.delete<{ success: boolean; archived: boolean }>(`/clinic/practitioners/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: DOCTORS_KEY }),
  });
}
