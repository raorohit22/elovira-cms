/**
 * @fileoverview Patient management hooks
 * @module lib/hooks/use-patients
 * @description React Query hooks for patient CRUD operations.
 * Endpoints target the clinic app at /clinic/patients.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

/** Patient entity shape */
export interface Patient {
  id: string;
  mrn?: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: 'MALE' | 'FEMALE' | 'OTHER' | 'UNKNOWN';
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
  dateOfBirth: string;
  gender: string;
  email?: string;
  phone?: string;
  bloodGroup?: string;
  address?: string;
  emergencyContact?: string;
  insuranceId?: string;
}

/** Payload for updating a patient */
export type UpdatePatientPayload = Partial<CreatePatientPayload>;

const PATIENTS_KEY = ['patients'] as const;

/** Fetch list of patients (search supported via query param 'q') */
export function usePatients(page = 1, limit = 20, search?: string) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (search) params.append('q', search);

  return useQuery<Patient[]>({
    queryKey: [...PATIENTS_KEY, { page, limit, search }],
    queryFn: () => apiClient.get<Patient[]>(`/clinic/patients?${params}`),
  });
}

/** Fetch a single patient by ID or MRN */
export function usePatient(idOrMrn: string) {
  return useQuery<Patient>({
    queryKey: [...PATIENTS_KEY, idOrMrn],
    queryFn: () => apiClient.get<Patient>(`/clinic/patients/${idOrMrn}`),
    enabled: !!idOrMrn,
  });
}

/** Register a new patient */
export function useCreatePatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePatientPayload) =>
      apiClient.post<Patient>('/clinic/patients', payload),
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
      apiClient.patch<Patient>(`/clinic/patients/${id}`, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PATIENTS_KEY });
      qc.invalidateQueries({ queryKey: [...PATIENTS_KEY, id] });
    },
  });
}

/** Fetch patient prescriptions */
export function usePatientPrescriptions(patientId: string) {
  return useQuery({
    queryKey: [...PATIENTS_KEY, patientId, 'prescriptions'],
    queryFn: () => apiClient.get(`/clinic/patients/${patientId}/prescriptions`),
    enabled: !!patientId,
  });
}

/** Fetch patient lab orders */
export function usePatientLabOrders(patientId: string) {
  return useQuery({
    queryKey: [...PATIENTS_KEY, patientId, 'lab-orders'],
    queryFn: () => apiClient.get(`/clinic/patients/${patientId}/lab-orders`),
    enabled: !!patientId,
  });
}

/** Fetch patient invoices */
export function usePatientInvoices(patientId: string) {
  return useQuery({
    queryKey: [...PATIENTS_KEY, patientId, 'invoices'],
    queryFn: () => apiClient.get(`/clinic/patients/${patientId}/invoices`),
    enabled: !!patientId,
  });
}

/** Delete a patient */
export function useDeletePatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiClient.delete<void>(`/clinic/patients/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PATIENTS_KEY });
    },
  });
}

/** Fetch patient EHR (Electronic Health Record) */
export function usePatientEhr(patientId: string) {
  return useQuery({
    queryKey: [...PATIENTS_KEY, patientId, 'ehr'],
    queryFn: () => apiClient.get(`/clinic/patients/${patientId}/ehr`),
    enabled: !!patientId,
  });
}

/** Fetch patient medical history */
export function usePatientHistory(patientId: string) {
  return useQuery({
    queryKey: [...PATIENTS_KEY, patientId, 'history'],
    queryFn: () => apiClient.get(`/clinic/patients/${patientId}/history`),
    enabled: !!patientId,
  });
}

/** Fetch patient documents */
export function usePatientDocuments(patientId: string) {
  return useQuery({
    queryKey: [...PATIENTS_KEY, patientId, 'documents'],
    queryFn: () => apiClient.get(`/clinic/patients/${patientId}/documents`),
    enabled: !!patientId,
  });
}
