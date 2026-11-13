/**
 * @fileoverview Pharmacy module hooks
 * @module lib/hooks/use-pharmacy
 * @description React Query hooks for pharmacy stock and prescription dispensing.
 * Endpoints target /clinic/pharmacy/* and /clinic/patients/:id/prescriptions.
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

const RX_KEY = ['prescriptions'] as const;
const PHARMACY_KEY = ['pharmacy'] as const;

/** Fetch prescriptions for a patient */
export function usePrescriptions(patientId?: string) {
  return useQuery<Prescription[]>({
    queryKey: [...RX_KEY, { patientId }],
    queryFn: () =>
      patientId
        ? apiClient.get<Prescription[]>(`/clinic/patients/${patientId}/prescriptions`)
        : apiClient.get<Prescription[]>('/clinic/patients/prescriptions'),
    enabled: !!patientId,
  });
}

/** Create a prescription (attached to an encounter) */
export function useCreatePrescription() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePrescriptionPayload & { encounterId: string }) =>
      apiClient.post<Prescription>(
        `/clinic/encounters/${payload.encounterId}/prescriptions`,
        payload,
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: RX_KEY }),
  });
}

/** Dispense a prescription (pharmacy workflow) */
export function useDispensePrescription() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { prescriptionId: string; dispensedBy: string }) =>
      apiClient.post<void>('/clinic/pharmacy/dispense', payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: RX_KEY });
      qc.invalidateQueries({ queryKey: PHARMACY_KEY });
    },
  });
}

/** Fetch pharmacy stock inventory */
export function usePharmacyInventory() {
  return useQuery<PharmacyItem[]>({
    queryKey: [...PHARMACY_KEY, 'stock'],
    queryFn: () => apiClient.get<PharmacyItem[]>('/clinic/pharmacy/stock'),
  });
}
