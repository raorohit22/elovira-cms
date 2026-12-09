/**
 * @fileoverview Pharmacy module hooks
 * @module lib/hooks/use-pharmacy
 * @description React Query hooks for pharmacy medicines, suppliers, purchase orders, transfers, expiry alerts, stock adjustments, and prescriptions.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { MedicineCategory } from '@/features/pharmacy/types/medicine';
import type { StockLocation } from '@/features/inventory/types/inventory';

export const MEDICINE_CATEGORIES: MedicineCategory[] = [
  'Tablet',
  'Capsule',
  'Syrup',
  'Injectable',
  'Ointment',
  'Drops',
  'Inhaler',
];

export const PHARMACY_LOCATIONS: StockLocation[] = [
  'Main Pharmacy',
  'Ward Store',
  'OT Store',
  'ICU Store',
];

export interface Prescription {
  id: string;
  prescription_number?: string;
  patient_id?: string;
  patientId?: string;
  patient_name?: string;
  patientName?: string;
  doctorId?: string;
  doctor_name?: string;
  doctorName?: string;
  appointmentId?: string;
  items?: Array<{
    id: string;
    medicationId?: string;
    name: string;
    dosage: string;
    doseUnit?: string;
    frequency: string;
    durationDays?: number;
    quantity: number;
  }>;
  medications?: PrescriptionMedication[];
  notes?: string;
  status: string;
  tenantId?: string;
  created_at?: string;
  createdAt?: string;
}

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

export interface PharmacyItem {
  id: string;
  sku?: string;
  name: string;
  genericName?: string;
  category: string;
  manufacturer?: string;
  stock: number;
  reorderLevel: number;
  unitPrice: number;
  expiryDate?: string;
  batchNumber?: string;
  status: string;
  batches?: Array<{
    id: string;
    batchNumber: string;
    quantity: number;
    expiryDate: string;
    status: string;
  }>;
}

export interface PharmacySupplierRecord {
  id: string;
  name: string;
  category: string;
  phone: string;
  email: string;
  address?: string;
  city?: string;
  country?: string;
  contactPerson?: string;
  contractDate?: string;
  status: string;
  ordersThisMonth?: number;
  onTimeRate?: number;
}

export interface PharmacyPurchaseOrderRecord {
  id: string;
  orderId: string;
  supplier: string;
  items: string;
  amount: number;
  orderDate: string;
  expectedDate?: string;
  status: string;
  notes?: string;
}

export interface PharmacyTransferRecord {
  id: string;
  transferId: string;
  medicineName: string;
  fromLocation: string;
  toLocation: string;
  quantity: number;
  date: string;
  priority: string;
  status: string;
}

export interface PharmacyExpiryAlertRecord {
  id: string;
  medicineName: string;
  batchNumber: string;
  location: string;
  quantity: number;
  expiryDate: string;
  daysRemaining: number;
  status: string;
  unitPrice: number;
}

const RX_KEY = ['prescriptions'] as const;
const PHARMACY_KEY = ['pharmacy'] as const;

export function usePrescriptions(patientId?: string) {
  return useQuery<Prescription[]>({
    queryKey: [...RX_KEY, { patientId }],
    queryFn: () =>
      patientId
        ? apiClient.get<Prescription[]>(`/clinic/patients/${patientId}/prescriptions`)
        : apiClient.get<Prescription[]>('/clinic/pharmacy/prescriptions'),
    enabled: !!patientId,
  });
}

export function usePharmacyPrescriptions() {
  return useQuery<Prescription[]>({
    queryKey: [...PHARMACY_KEY, 'prescriptions'],
    queryFn: () => apiClient.get<Prescription[]>('/clinic/pharmacy/prescriptions'),
  });
}

export function useDispensePharmacyPrescription() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (prescriptionId: string) =>
      apiClient.post(`/clinic/pharmacy/prescriptions/${prescriptionId}/dispense`, {}),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [...PHARMACY_KEY, 'prescriptions'] });
      qc.invalidateQueries({ queryKey: PHARMACY_KEY });
    },
  });
}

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

export function usePharmacyInventory() {
  return useQuery<PharmacyItem[]>({
    queryKey: [...PHARMACY_KEY, 'stock'],
    queryFn: () => apiClient.get<PharmacyItem[]>('/clinic/pharmacy/stock'),
  });
}

export function useCreateMedicine() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiClient.post('/clinic/pharmacy/medicines', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: PHARMACY_KEY }),
  });
}

export function useUpdateMedicine() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string } & Record<string, unknown>) =>
      apiClient.patch(`/clinic/pharmacy/medicines/${id}`, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: PHARMACY_KEY }),
  });
}

export function useDeleteMedicine() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/clinic/pharmacy/medicines/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: PHARMACY_KEY }),
  });
}

export function useAdjustPharmacyStock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      itemId: string;
      quantity: number;
      adjustmentType?: 'add' | 'remove' | 'set';
      reason?: string;
    }) => apiClient.post('/clinic/pharmacy/stock/adjust', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: PHARMACY_KEY }),
  });
}

export function usePharmacySuppliers() {
  return useQuery<PharmacySupplierRecord[]>({
    queryKey: [...PHARMACY_KEY, 'suppliers'],
    queryFn: () => apiClient.get<PharmacySupplierRecord[]>('/clinic/pharmacy/suppliers'),
  });
}

export function useSupplierMutations() {
  const qc = useQueryClient();
  const inv = () => qc.invalidateQueries({ queryKey: [...PHARMACY_KEY, 'suppliers'] });
  return {
    createSupplier: useMutation({
      mutationFn: (body: Record<string, unknown>) => apiClient.post('/clinic/pharmacy/suppliers', body),
      onSuccess: inv,
    }),
    updateSupplier: useMutation({
      mutationFn: ({ id, ...body }: { id: string } & Record<string, unknown>) =>
        apiClient.patch(`/clinic/pharmacy/suppliers/${id}`, body),
      onSuccess: inv,
    }),
    deleteSupplier: useMutation({
      mutationFn: (id: string) => apiClient.delete(`/clinic/pharmacy/suppliers/${id}`),
      onSuccess: inv,
    }),
  };
}

export function usePharmacyPurchaseOrders() {
  return useQuery<PharmacyPurchaseOrderRecord[]>({
    queryKey: [...PHARMACY_KEY, 'purchase-orders'],
    queryFn: () =>
      apiClient.get<PharmacyPurchaseOrderRecord[]>('/clinic/pharmacy/purchase-orders'),
  });
}

export function usePurchaseOrderMutations() {
  const qc = useQueryClient();
  const inv = () => qc.invalidateQueries({ queryKey: PHARMACY_KEY });
  return {
    createPurchaseOrder: useMutation({
      mutationFn: (body: Record<string, unknown>) =>
        apiClient.post('/clinic/pharmacy/purchase-orders', body),
      onSuccess: inv,
    }),
    updatePurchaseOrderStatus: useMutation({
      mutationFn: ({ id, status }: { id: string; status: string }) =>
        apiClient.patch(`/clinic/pharmacy/purchase-orders/${id}/status`, { status }),
      onSuccess: inv,
    }),
  };
}

export function usePharmacyTransfers() {
  return useQuery<PharmacyTransferRecord[]>({
    queryKey: [...PHARMACY_KEY, 'transfers'],
    queryFn: () => apiClient.get<PharmacyTransferRecord[]>('/clinic/pharmacy/transfers'),
  });
}

export function useCreateTransfer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: Record<string, unknown>) => apiClient.post('/clinic/pharmacy/transfers', body),
    onSuccess: () => qc.invalidateQueries({ queryKey: PHARMACY_KEY }),
  });
}

export function usePharmacyExpiryAlerts() {
  return useQuery<PharmacyExpiryAlertRecord[]>({
    queryKey: [...PHARMACY_KEY, 'expiry-alerts'],
    queryFn: () =>
      apiClient.get<PharmacyExpiryAlertRecord[]>('/clinic/pharmacy/expiry-alerts'),
  });
}
