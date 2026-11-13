/**
 * @fileoverview Pharmacy module hooks
 * @module lib/hooks/use-pharmacy
 * @description React Query hooks for pharmacy, prescriptions, and medication dispensing.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

/** Prescription entity */
export interface Prescription {
  id: string;
  patientId: string;
  patientName?: string;
  doctorId: string;
  doctorName?: string;
  appointmentId?: string;
  medications: PrescriptionMedication[];
  notes?: string;
  status: 'active' | 'dispensed' | 'cancelled';
  tenantId: string;
  createdAt: string;
}

/** Single medication line within a prescription */
export interface PrescriptionMedication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  quantity: number;
  instructions?: string;
}

export interface CreatePrescriptionPayload {
  patientId: string;
  doctorId: string;
  appointmentId?: string;
  medications: PrescriptionMedication[];
  notes?: string;
}

const RX_KEY = ['prescriptions'] as const;
const PHARMACY_KEY = ['pharmacy'] as const;

/** Fetch prescriptions, optionally filtered by patient */
export function usePrescriptions(patientId?: string) {
  const endpoint = patientId
    ? `/prescriptions?patientId=${patientId}`
    : '/prescriptions';
  return useQuery<Prescription[]>({
    queryKey: [...RX_KEY, { patientId }],
    queryFn: () => apiClient.get<Prescription[]>(endpoint),
  });
}

/** Fetch single prescription */
export function usePrescription(id: string) {
  return useQuery<Prescription>({
    queryKey: [...RX_KEY, id],
    queryFn: () => apiClient.get<Prescription>(`/prescriptions/${id}`),
    enabled: !!id,
  });
}

/** Create a new prescription */
export function useCreatePrescription() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePrescriptionPayload) =>
      apiClient.post<Prescription>('/prescriptions', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: RX_KEY }),
  });
}

/** Dispense a prescription (pharmacy workflow) */
export function useDispensePrescription() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (prescriptionId: string) =>
      apiClient.post<void>(`/pharmacy/dispense/${prescriptionId}`, {}),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: RX_KEY });
      qc.invalidateQueries({ queryKey: PHARMACY_KEY });
    },
  });
}

/** Inventory item in the pharmacy */
export interface PharmacyItem {
  id: string;
  name: string;
  genericName?: string;
  category: string;
  stock: number;
  reorderLevel: number;
  unitPrice: number;
  expiryDate?: string;
  batchNumber?: string;
  status: 'in-stock' | 'low-stock' | 'out-of-stock' | 'expired';
}

/** Fetch pharmacy inventory */
export function usePharmacyInventory(page = 1, limit = 50) {
  return useQuery<{ data: PharmacyItem[]; total: number }>({
    queryKey: [...PHARMACY_KEY, 'inventory', { page, limit }],
    queryFn: () => apiClient.get(`/pharmacy/inventory?page=${page}&limit=${limit}`),
  });
}
