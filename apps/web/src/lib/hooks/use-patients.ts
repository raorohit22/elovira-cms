/**
 * @fileoverview Patient management hooks
 * @module lib/hooks/use-patients
 * @description React Query hooks for patient CRUD aligned with `/clinic/patients`.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface Patient {
  id: string;
  mrn: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER' | 'UNKNOWN';
  bloodGroup?: string;
  phone: string;
  email?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
  isActive: boolean;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePatientPayload {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER' | 'UNKNOWN';
  phone: string;
  email?: string;
  bloodGroup?: string;
  address?: string;
  city?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
}

export type UpdatePatientPayload = Partial<CreatePatientPayload> & { isActive?: boolean };

const PATIENTS_KEY = ['patients'] as const;

export function usePatients(page = 1, limit = 50, search?: string) {
  const params = new URLSearchParams();
  if (search) params.append('q', search);
  const qs = params.toString();

  return useQuery<Patient[]>({
    queryKey: [...PATIENTS_KEY, { page, limit, search }],
    queryFn: async () => {
      const all = await apiClient.get<Patient[]>(`/clinic/patients${qs ? `?${qs}` : ''}`);
      const start = (page - 1) * limit;
      return all.slice(start, start + limit);
    },
  });
}

export function usePatient(idOrMrn: string) {
  return useQuery<Patient>({
    queryKey: [...PATIENTS_KEY, idOrMrn],
    queryFn: () => apiClient.get<Patient>(`/clinic/patients/${idOrMrn}`),
    enabled: !!idOrMrn,
  });
}

export function useCreatePatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePatientPayload) =>
      apiClient.post<Patient>('/clinic/patients', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: PATIENTS_KEY }),
  });
}

export function useUpdatePatient(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdatePatientPayload) =>
      apiClient.patch<Patient>(`/clinic/patients/${id}`, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PATIENTS_KEY });
      qc.invalidateQueries({ queryKey: [...PATIENTS_KEY, id] });
    },
  });
}

export function useDeletePatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiClient.delete<{ success: boolean; archived: boolean }>(`/clinic/patients/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: PATIENTS_KEY }),
  });
}

export function usePatientPrescriptions(patientId: string) {
  return useQuery({
    queryKey: [...PATIENTS_KEY, patientId, 'prescriptions'],
    queryFn: () => apiClient.get(`/clinic/patients/${patientId}/prescriptions`),
    enabled: !!patientId,
  });
}

export function usePatientLabOrders(patientId: string) {
  return useQuery({
    queryKey: [...PATIENTS_KEY, patientId, 'lab-orders'],
    queryFn: () => apiClient.get(`/clinic/patients/${patientId}/lab-orders`),
    enabled: !!patientId,
  });
}

export function usePatientInvoices(patientId: string) {
  return useQuery({
    queryKey: [...PATIENTS_KEY, patientId, 'invoices'],
    queryFn: () => apiClient.get(`/clinic/patients/${patientId}/invoices`),
    enabled: !!patientId,
  });
}

export function usePatientEhr(patientId: string) {
  return useQuery({
    queryKey: [...PATIENTS_KEY, patientId, 'ehr'],
    queryFn: () => apiClient.get(`/clinic/patients/${patientId}/ehr`),
    enabled: !!patientId,
  });
}

export function usePatientHistory(patientId: string) {
  return useQuery({
    queryKey: [...PATIENTS_KEY, patientId, 'history'],
    queryFn: () => apiClient.get(`/clinic/patients/${patientId}/history`),
    enabled: !!patientId,
  });
}

export function usePatientDocuments(patientId: string) {
  return useQuery({
    queryKey: [...PATIENTS_KEY, patientId, 'documents'],
    queryFn: () => apiClient.get(`/clinic/patients/${patientId}/documents`),
    enabled: !!patientId,
  });
}
