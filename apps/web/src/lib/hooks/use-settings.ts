/**
 * @fileoverview Settings management hooks
 * @module lib/hooks/use-settings
 * @description React Query hooks for system configuration and settings.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

/** Generic settings entry */
export interface SettingsEntry {
  key: string;
  value: unknown;
  group: string;
  label?: string;
  description?: string;
  type: 'string' | 'number' | 'boolean' | 'json';
  updatedAt: string;
}

/** Organization / clinic profile settings */
export interface OrganizationSettings {
  name: string;
  logo?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  timezone?: string;
  currency?: string;
  dateFormat?: string;
  fiscalYearStart?: string;
}

const SETTINGS_KEY = ['settings'] as const;

/** Fetch settings by group */
export function useSettings(group: string) {
  return useQuery<SettingsEntry[]>({
    queryKey: [...SETTINGS_KEY, group],
    queryFn: () =>
      apiClient.get<SettingsEntry[]>(`/settings?group=${group}`),
    enabled: !!group,
  });
}

/** Fetch a specific setting by key */
export function useSetting(key: string) {
  return useQuery<SettingsEntry>({
    queryKey: [...SETTINGS_KEY, 'key', key],
    queryFn: () => apiClient.get<SettingsEntry>(`/settings/${key}`),
    enabled: !!key,
  });
}

/** Fetch organization settings */
export function useOrganizationSettings() {
  return useQuery<OrganizationSettings>({
    queryKey: [...SETTINGS_KEY, 'organization'],
    queryFn: () =>
      apiClient.get<OrganizationSettings>('/settings/organization'),
  });
}

/** Fetch a single typed tenant setting value by key with default fallback. */
export function useTenantSetting<T>(key: string, defaultValue: T) {
  const qc = useQueryClient();
  const query = useQuery<T>({
    queryKey: [...SETTINGS_KEY, 'value', key],
    queryFn: async () => {
      const raw = await apiClient.get<T | null>(`/settings/${encodeURIComponent(key)}`);
      return raw === null || raw === undefined ? defaultValue : raw;
    },
    enabled: !!key,
  });
  const mutation = useMutation({
    mutationFn: (value: T) =>
      apiClient.put<SettingsEntry>(`/settings/${encodeURIComponent(key)}`, { value }),
    onSuccess: (_data, value) => {
      qc.setQueryData([...SETTINGS_KEY, 'value', key], value);
      qc.invalidateQueries({ queryKey: [...SETTINGS_KEY, 'value', key] });
    },
  });
  return {
    data: query.data ?? defaultValue,
    isLoading: query.isLoading,
    save: mutation.mutateAsync,
    isSaving: mutation.isPending,
  };
}

/** Update a settings entry */
export function useUpdateSetting() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { key: string; value: unknown }) =>
      apiClient.put<SettingsEntry>(`/settings/${payload.key}`, {
        value: payload.value,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: SETTINGS_KEY }),
  });
}

/** Bulk update settings */
export function useBulkUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (entries: Array<{ key: string; value: unknown }>) =>
      apiClient.put<void>('/settings/bulk', { entries }),
    onSuccess: () => qc.invalidateQueries({ queryKey: SETTINGS_KEY }),
  });
}
