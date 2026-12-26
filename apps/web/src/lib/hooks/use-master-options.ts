/**
 * @fileoverview Centralized Live Option Hooks for Enterprise Form Dropdowns
 * @module lib/hooks/use-master-options
 */

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import type {
  ExpenseCategoryMasterItem,
  InsuranceProviderItem,
  PaymentMethodMasterItem,
  PincodeMasterItem,
} from '@elovira/contracts';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth';
import { useMasterDomainList, useMasterLookup } from './use-masters';

export interface SelectOptionItem {
  value: string;
  label: string;
  code?: string;
}

/** Appends the current form value if not already present so editing historical records never blanks out. */
export function mergeCurrentOption(
  options: readonly SelectOptionItem[],
  currentValue?: string | null,
): SelectOptionItem[] {
  const trimmed = currentValue?.trim();
  if (!trimmed) return [...options];
  if (options.some((o) => o.value === trimmed || o.value.toLowerCase() === trimmed.toLowerCase())) {
    return [...options];
  }
  return [{ value: trimmed, label: trimmed }, ...options];
}

function useLookupAsSelectOptions(tableKey: string, valueMode: 'code' | 'label' = 'label') {
  const { data = [], isLoading } = useMasterLookup(tableKey, { activeOnly: true });
  const options = useMemo<SelectOptionItem[]>(
    () =>
      data.map((item) => ({
        value: valueMode === 'code' ? item.code : item.label,
        label: item.label,
        code: item.code,
      })),
    [data, valueMode],
  );
  return { options, isLoading };
}

export function useDepartmentOptions() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data = [], isLoading } = useQuery<Array<{ id: string; department_name?: string; name?: string; status?: string }>>({
    queryKey: ['clinic', 'hrm', 'departments'],
    queryFn: () => apiClient.get('/clinic/departments'),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });
  const options = useMemo<SelectOptionItem[]>(
    () =>
      data
        .filter((d) => String(d.status || 'Active').toLowerCase() === 'active')
        .map((d) => {
          const name = String(d.department_name || d.name || '');
          return { value: name, label: name };
        })
        .filter((o) => Boolean(o.value)),
    [data],
  );
  return { options, isLoading };
}

export function useSpecializationOptions() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data = [], isLoading } = useQuery<Array<{ id: string; name?: string; status?: string }>>({
    queryKey: ['clinic-specializations'],
    queryFn: () => apiClient.get('/clinic/specializations'),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });
  const options = useMemo<SelectOptionItem[]>(
    () =>
      data
        .filter((s) => String(s.status || 'Active').toLowerCase() === 'active' && Boolean(s.name))
        .map((s) => ({ value: String(s.name), label: String(s.name) })),
    [data],
  );
  return { options, isLoading };
}

export function useBloodGroupOptions() {
  return useLookupAsSelectOptions('BLOOD_GROUPS', 'label');
}

export function useQualificationOptions() {
  return useLookupAsSelectOptions('QUALIFICATIONS', 'label');
}

export function useDrugCategoryOptions() {
  return useLookupAsSelectOptions('DRUG_CATEGORIES', 'label');
}

export function useDosageFormOptions() {
  return useLookupAsSelectOptions('DOSAGE_FORMS', 'label');
}

export function useAdministrationRouteOptions() {
  return useLookupAsSelectOptions('ADMINISTRATION_ROUTES', 'code');
}

export function usePharmacyStoreOptions() {
  return useLookupAsSelectOptions('PHARMACY_STORES', 'label');
}

export function useSupplierCategoryOptions() {
  return useLookupAsSelectOptions('SUPPLIER_CATEGORIES', 'label');
}

export function useLabTestCategoryOptions() {
  return useLookupAsSelectOptions('LAB_TEST_CATEGORIES', 'label');
}

export function useImagingModalityOptions() {
  return useLookupAsSelectOptions('IMAGING_MODALITIES', 'label');
}

export function useConsultationTypeOptions() {
  return useLookupAsSelectOptions('CONSULTATION_TYPES', 'code');
}

export function useInsuranceProviderOptions() {
  const { data = [], isLoading } = useMasterDomainList<InsuranceProviderItem>(
    'insurance-providers',
    '/masters/domain/insurance-providers',
  );
  const options = useMemo<SelectOptionItem[]>(
    () => data.filter((p) => p.isActive).map((p) => ({ value: p.name, label: p.name, code: p.code })),
    [data],
  );
  return { options, isLoading };
}

export function usePaymentMethodOptions() {
  const { data = [], isLoading } = useMasterDomainList<PaymentMethodMasterItem>(
    'payment-methods',
    '/masters/domain/payment-methods',
  );
  const options = useMemo<SelectOptionItem[]>(
    () => data.filter((p) => p.isActive).map((p) => ({ value: p.code, label: p.name, code: p.code })),
    [data],
  );
  return { options, isLoading };
}

export function useExpenseCategoryOptions() {
  const { data = [], isLoading } = useMasterDomainList<ExpenseCategoryMasterItem>(
    'expense-categories',
    '/masters/domain/expense-categories',
  );
  const options = useMemo<SelectOptionItem[]>(
    () => data.filter((c) => c.isActive).map((c) => ({ value: c.name, label: c.name, code: c.code })),
    [data],
  );
  return { options, isLoading };
}

export function usePincodeOptions() {
  return useMasterDomainList<PincodeMasterItem>('pincodes', '/masters/domain/pincodes');
}
