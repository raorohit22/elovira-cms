/**
 * @fileoverview React Query Hooks & Mutators for Enterprise Master Data Management (MDM) Center
 * @module lib/hooks/use-masters
 */

import { useContext } from 'react';
import { QueryClient, QueryClientContext, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  LabTestCatalogItem,
  MasterBulkStatusRequest,
  MasterBulkStatusResult,
  MasterCsvImportResult,
  MasterLifecycleStatus,
  MasterLookupOption,
  MasterRegistryEntry,
  MasterRegistryResponse,
} from '@elovira/contracts';
import { apiClient, downloadProtectedFile } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth';

export const MASTERS_QUERY_KEY = ['masters'] as const;

// Idle fallback prevents crashes if nav hooks render outside QueryClientProvider in unit tests
const FALLBACK_QUERY_CLIENT = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

export interface LookupQueryOptions {
  activeOnly?: boolean;
  parentCode?: string;
  enabled?: boolean;
}

export interface UpsertLookupPayload {
  id?: string;
  code: string;
  label: string;
  description?: string;
  parentCode?: string;
  sortOrder?: number;
  status?: MasterLifecycleStatus;
  metadata?: Record<string, unknown>;
}

/** Retrieves permission-filtered MDM categories, master definitions, and live record counts. */
export function useMasterRegistry(enabled = true) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const ctxClient = useContext(QueryClientContext);
  return useQuery<MasterRegistryResponse>(
    {
      queryKey: [...MASTERS_QUERY_KEY, 'registry'],
      queryFn: () => apiClient.get<MasterRegistryResponse>('/masters/registry'),
      enabled: Boolean(ctxClient) && enabled && isAuthenticated,
      staleTime: 60_000,
    },
    ctxClient ?? FALLBACK_QUERY_CLIENT,
  );
}

/** Searches accessible master catalog entities by keyword. */
export function useMasterSearch(query: string, enabled = true) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery<MasterRegistryEntry[]>({
    queryKey: [...MASTERS_QUERY_KEY, 'search', query],
    queryFn: () => apiClient.get<MasterRegistryEntry[]>(`/masters/search?q=${encodeURIComponent(query)}`),
    enabled: enabled && isAuthenticated,
    staleTime: 30_000,
  });
}

/** Retrieves standardized reference lookup options with optional active & parent filters. */
export function useMasterLookup(tableKey: string, opts: LookupQueryOptions = {}) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const activeOnly = opts.activeOnly ?? true;
  const params = new URLSearchParams();
  if (activeOnly) params.set('activeOnly', 'true');
  if (opts.parentCode) params.set('parentCode', opts.parentCode);
  const qs = params.toString();

  return useQuery<MasterLookupOption[]>({
    queryKey: [...MASTERS_QUERY_KEY, 'lookup', tableKey, activeOnly, opts.parentCode || ''],
    queryFn: () =>
      apiClient.get<MasterLookupOption[]>(`/masters/lookups/${encodeURIComponent(tableKey)}${qs ? `?${qs}` : ''}`),
    enabled: Boolean(tableKey) && (opts.enabled ?? true) && isAuthenticated,
    staleTime: 60_000,
  });
}

/** Generic list hook for normalized domain master tables. */
export function useMasterDomainList<T>(masterKey: string, endpoint: string, enabled = true) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery<T[]>({
    queryKey: [...MASTERS_QUERY_KEY, 'domain', masterKey],
    queryFn: () => apiClient.get<T[]>(endpoint),
    enabled: Boolean(endpoint) && enabled && isAuthenticated,
    staleTime: 30_000,
  });
}

/** Convenience hook loading clinical lab tests catalog (`/clinic/lab/tests`). */
export function useLabTestsMaster(enabled = true) {
  return useMasterDomainList<LabTestCatalogItem>('lab-tests', '/clinic/lab/tests', enabled);
}

/** Convenience hook loading clinical terminology concepts (`/clinic/terminology/concepts`). */
export function useTerminologyMaster(systemCode?: string, search?: string, enabled = true) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const params = new URLSearchParams();
  if (systemCode) params.set('system', systemCode);
  if (search?.trim()) params.set('search', search.trim());
  const qs = params.toString();

  return useQuery<Array<Record<string, unknown>>>({
    queryKey: [...MASTERS_QUERY_KEY, 'terminology', systemCode || 'ALL', search || ''],
    queryFn: () => apiClient.get<Array<Record<string, unknown>>>(`/clinic/terminology/concepts${qs ? `?${qs}` : ''}`),
    enabled: enabled && isAuthenticated,
    staleTime: 30_000,
  });
}

/** Full CRUD & status lifecycle mutations for reference lookup tables. */
export function useLookupCrudMutations(tableKey: string) {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: [...MASTERS_QUERY_KEY, 'lookup', tableKey] });
    qc.invalidateQueries({ queryKey: [...MASTERS_QUERY_KEY, 'registry'] });
  };

  const upsert = useMutation({
    mutationFn: (payload: UpsertLookupPayload) =>
      payload.id
        ? apiClient.patch<MasterLookupOption>(`/masters/lookups/${encodeURIComponent(tableKey)}/${encodeURIComponent(payload.id)}`, payload)
        : apiClient.post<MasterLookupOption>(`/masters/lookups/${encodeURIComponent(tableKey)}`, payload),
    onSuccess: invalidate,
  });

  const setStatus = useMutation({
    mutationFn: ({ idOrCode, status }: { idOrCode: string; status: MasterLifecycleStatus }) =>
      apiClient.patch<MasterLookupOption>(
        `/masters/lookups/${encodeURIComponent(tableKey)}/${encodeURIComponent(idOrCode)}/status`,
        { status },
      ),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (idOrCode: string) =>
      apiClient.delete<{ deleted: boolean; idOrCode: string }>(
        `/masters/lookups/${encodeURIComponent(tableKey)}/${encodeURIComponent(idOrCode)}`,
      ),
    onSuccess: invalidate,
  });

  return { upsert, setStatus, remove };
}

/** Reusable create/update/delete mutations for normalized domain master endpoints. */
export function useDomainMasterMutations<TPayload extends Record<string, unknown>>(
  masterKey: string,
  baseEndpoint: string,
  extraInvalidateKeys: readonly (readonly string[])[] = [],
) {
  const qc = useQueryClient();
  const invalidateAll = () => {
    qc.invalidateQueries({ queryKey: [...MASTERS_QUERY_KEY, 'domain', masterKey] });
    qc.invalidateQueries({ queryKey: [...MASTERS_QUERY_KEY, 'registry'] });
    for (const key of extraInvalidateKeys) {
      qc.invalidateQueries({ queryKey: [...key] });
    }
  };

  const create = useMutation({
    mutationFn: (payload: TPayload) => apiClient.post<Record<string, unknown>>(baseEndpoint, payload),
    onSuccess: invalidateAll,
  });

  const update = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<TPayload> }) =>
      apiClient.patch<Record<string, unknown>>(`${baseEndpoint}/${encodeURIComponent(id)}`, payload),
    onSuccess: invalidateAll,
  });

  const remove = useMutation({
    mutationFn: (id: string) => apiClient.delete<{ deleted: boolean; id: string }>(`${baseEndpoint}/${encodeURIComponent(id)}`),
    onSuccess: invalidateAll,
  });

  return { create, update, remove };
}

/** Bulk lifecycle mutation for eligible master catalogs. */
export function useBulkMasterStatusMutation(masterKey: string, invalidateKeys: readonly (readonly string[])[] = []) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: MasterBulkStatusRequest) =>
      apiClient.post<MasterBulkStatusResult>(`/masters/${encodeURIComponent(masterKey)}/bulk-status`, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [...MASTERS_QUERY_KEY] });
      for (const k of invalidateKeys) {
        qc.invalidateQueries({ queryKey: [...k] });
      }
    },
  });
}

/** Dry-run validator and committer for CSV master imports. */
export function useImportMasterCsvMutation(masterKey: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { csvContent: string; dryRun: boolean }) =>
      apiClient.post<MasterCsvImportResult>(`/masters/${encodeURIComponent(masterKey)}/import`, body),
    onSuccess: (res) => {
      if (!res.dryRun) {
        qc.invalidateQueries({ queryKey: [...MASTERS_QUERY_KEY] });
      }
    },
  });
}

/** Triggers authenticated CSV file download from backend master export endpoint. */
export async function exportMasterCsv(masterKey: string): Promise<void> {
  await downloadProtectedFile(
    `/masters/${encodeURIComponent(masterKey)}/export`,
    `${masterKey}-master.csv`,
  );
}
