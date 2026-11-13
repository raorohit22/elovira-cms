/**
 * @fileoverview Patient management hooks
 * @module lib/hooks/use-patients
 * @description React Query hooks for patient CRUD operations.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

/** Patient entity shape */
export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other';
  bloodGroup?: string;
  address?: string;
  emergencyContact?: string;
  insuranceId?: string;
  status: 'active' | 'inactive' | 'discharged';
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

/** Payload for creating a new patient */
export interface CreatePatientPayload {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  bloodGroup?: string;
  address?: string;
  emergencyContact?: string;
  insuranceId?: string;
}

/** Payload for updating a patient */
export type UpdatePatientPayload = Partial<CreatePatientPayload>;

/** Paginated list response */
interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

const PATIENTS_KEY = ['patients'] as const;

/** Fetch paginated list of patients */
export function usePatients(page = 1, limit = 20, search?: string) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (search) params.append('search', search);

  return useQuery<PaginatedResponse<Patient>>({
    queryKey: [...PATIENTS_KEY, { page, limit, search }],
    queryFn: () => apiClient.get<PaginatedResponse<Patient>>(`/patients?${params}`),
  });
}

/** Fetch a single patient by ID */
export function usePatient(id: string) {
  return useQuery<Patient>({
    queryKey: [...PATIENTS_KEY, id],
    queryFn: () => apiClient.get<Patient>(`/patients/${id}`),
    enabled: !!id,
  });
}

/** Create a new patient */
export function useCreatePatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePatientPayload) =>
      apiClient.post<Patient>('/patients', payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PATIENTS_KEY });
    },
  });
}

/** Update an existing patient */
export function useUpdatePatient(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdatePatientPayload) =>
      apiClient.patch<Patient>(`/patients/${id}`, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PATIENTS_KEY });
      qc.invalidateQueries({ queryKey: [...PATIENTS_KEY, id] });
    },
  });
}

/** Delete (soft) a patient */
export function useDeletePatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiClient.delete<void>(`/patients/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PATIENTS_KEY });
    },
  });
}
