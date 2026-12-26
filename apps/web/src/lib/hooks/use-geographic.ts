/**
 * @fileoverview Geographic Reference Hierarchy Hooks (Countries, States, Cities)
 * @module lib/hooks/use-geographic
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth';
import { hasAnyPermission } from '@/lib/permissions';

export interface ClinicBranch {
  id: string;
  code: string;
  name: string;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  is_default?: boolean;
  is_active?: boolean;
}

export function useClinicBranches() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const canReadBranches = hasAnyPermission(
    ['clinic:branches:read', 'clinic:doctor-portal:read', 'clinic:appointments:read'],
    user,
  );
  return useQuery<ClinicBranch[]>({
    queryKey: ['header-branches'],
    queryFn: () => apiClient.get<ClinicBranch[]>('/clinic/branches'),
    enabled: isAuthenticated && canReadBranches,
    staleTime: 60_000,
    retry: false,
  });
}

export interface CountryRecord {
  id: string;
  code: string;
  name: string;
  isoAlpha3?: string;
  phoneCode?: string;
  flagCode: string;
  status: 'Active' | 'Inactive';
}

export interface StateRecord {
  id: string;
  countryCode: string;
  countryName?: string;
  stateCode?: string;
  flagCode?: string;
  name: string;
  status: 'Active' | 'Inactive';
}

export interface CityRecord {
  id: string;
  countryCode: string;
  countryName?: string;
  flagCode?: string;
  stateName: string;
  districtName?: string;
  postalCode?: string;
  name: string;
  status: 'Active' | 'Inactive';
}

export function useGeographicCountries() {
  return useQuery<CountryRecord[]>({
    queryKey: ['clinic', 'geographic', 'countries'],
    queryFn: () => apiClient.get<CountryRecord[]>('/clinic/geographic/countries'),
    staleTime: 60_000,
  });
}

export function useGeographicStates() {
  return useQuery<StateRecord[]>({
    queryKey: ['clinic', 'geographic', 'states'],
    queryFn: () => apiClient.get<StateRecord[]>('/clinic/geographic/states'),
    staleTime: 60_000,
  });
}

export function useGeographicCities() {
  return useQuery<CityRecord[]>({
    queryKey: ['clinic', 'geographic', 'cities'],
    queryFn: () => apiClient.get<CityRecord[]>('/clinic/geographic/cities'),
    staleTime: 60_000,
  });
}

export function useGeographicMutations() {
  const qc = useQueryClient();
  const inv = (k: string) => qc.invalidateQueries({ queryKey: ['clinic', 'geographic', k] });
  return {
    createCountry: useMutation({
      mutationFn: (body: { code: string; name: string; isoAlpha3?: string; phoneCode?: string; status?: string }) =>
        apiClient.post<CountryRecord>('/clinic/geographic/countries', body),
      onSuccess: () => inv('countries'),
    }),
    updateCountry: useMutation({
      mutationFn: ({ id, ...body }: { id: string; name?: string; isoAlpha3?: string; phoneCode?: string; status?: string }) =>
        apiClient.patch<CountryRecord>(`/clinic/geographic/countries/${id}`, body),
      onSuccess: () => inv('countries'),
    }),
    deleteCountry: useMutation({
      mutationFn: (id: string) => apiClient.delete(`/clinic/geographic/countries/${id}`),
      onSuccess: () => inv('countries'),
    }),
    createState: useMutation({
      mutationFn: (body: { countryCode: string; stateCode?: string; name: string; status?: string }) =>
        apiClient.post<StateRecord>('/clinic/geographic/states', body),
      onSuccess: () => inv('states'),
    }),
    updateState: useMutation({
      mutationFn: ({ id, ...body }: { id: string; countryCode?: string; stateCode?: string; name?: string; status?: string }) =>
        apiClient.patch<StateRecord>(`/clinic/geographic/states/${id}`, body),
      onSuccess: () => inv('states'),
    }),
    deleteState: useMutation({
      mutationFn: (id: string) => apiClient.delete(`/clinic/geographic/states/${id}`),
      onSuccess: () => inv('states'),
    }),
    createCity: useMutation({
      mutationFn: (body: { countryCode: string; stateName: string; districtName?: string; postalCode?: string; name: string; status?: string }) =>
        apiClient.post<CityRecord>('/clinic/geographic/cities', body),
      onSuccess: () => inv('cities'),
    }),
    updateCity: useMutation({
      mutationFn: ({ id, ...body }: { id: string; countryCode?: string; stateName?: string; districtName?: string; postalCode?: string; name?: string; status?: string }) =>
        apiClient.patch<CityRecord>(`/clinic/geographic/cities/${id}`, body),
      onSuccess: () => inv('cities'),
    }),
    deleteCity: useMutation({
      mutationFn: (id: string) => apiClient.delete(`/clinic/geographic/cities/${id}`),
      onSuccess: () => inv('cities'),
    }),
  };
}
