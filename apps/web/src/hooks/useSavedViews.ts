/**
 * @fileoverview React Query + Write-Through Local Cache Hooks for Saved Table Views & Filter Presets
 * @module hooks/useSavedViews
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CreateSavedViewPayload,
  SavedTableView,
  SavedViewKind,
  UpdateSavedViewPayload,
} from '@elovira/contracts';
import { apiClient } from '@/lib/api-client';
import { readCachedViews, writeCachedViews } from '@/lib/preferences-views-cache';
import { useAuthStore } from '@/store/auth';

function savedViewsQueryKey(tenantId: string | undefined, userId: string | undefined, moduleKey: string, kind?: SavedViewKind) {
  return ['preferences-views', tenantId || 'system', userId || 'anon', moduleKey, kind || 'all'] as const;
}

/**
 * Fetches saved personal & organization-shared views for a module/filter bar,
 * seeded instantly from `tenantId:userId`-scoped localStorage cache.
 */
export function useSavedViewsQuery(moduleKey: string | undefined, kind?: SavedViewKind) {
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const enabled = Boolean(isAuthenticated && user?.id && moduleKey);
  const cacheKey = moduleKey ? `${moduleKey}:${kind || 'all'}` : '';

  return useQuery<SavedTableView[]>({
    queryKey: savedViewsQueryKey(user?.tenantId, user?.id, moduleKey || '', kind),
    enabled,
    initialData: () => (moduleKey ? readCachedViews(user?.tenantId, user?.id, cacheKey) : []),
    staleTime: 60_000,
    queryFn: async () => {
      const qs = new URLSearchParams();
      if (moduleKey) qs.set('moduleKey', moduleKey);
      if (kind) qs.set('kind', kind);
      const data = await apiClient.get<SavedTableView[]>(`/preferences/views?${qs.toString()}`);
      const list = Array.isArray(data) ? data : [];
      if (moduleKey) {
        writeCachedViews(user?.tenantId, user?.id, cacheKey, list);
      }
      return list;
    },
  });
}

/** Fetches all saved views accessible to the authenticated user (Settings -> Saved Views Manager). */
export function useAllSavedViewsQuery() {
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return useQuery<SavedTableView[]>({
    queryKey: ['preferences-views', user?.tenantId || 'system', user?.id || 'anon', '__all__'],
    enabled: Boolean(isAuthenticated && user?.id),
    staleTime: 30_000,
    queryFn: async () => {
      const data = await apiClient.get<SavedTableView[]>('/preferences/views/all');
      return Array.isArray(data) ? data : [];
    },
  });
}

/** Saves or updates a personal/organization view and invalidates both query cache and local cache. */
export function useSaveViewMutation(moduleKey?: string) {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);

  return useMutation({
    mutationFn: (payload: CreateSavedViewPayload) =>
      apiClient.post<SavedTableView>('/preferences/views', payload),
    onSuccess: (saved) => {
      const targetModule = moduleKey || saved.moduleKey;
      void queryClient.invalidateQueries({
        queryKey: ['preferences-views', user?.tenantId || 'system', user?.id || 'anon'],
      });
      const existing = readCachedViews(user?.tenantId, user?.id, `${targetModule}:${saved.kind}`);
      const next = [...existing.filter((v) => v.id !== saved.id), saved];
      writeCachedViews(user?.tenantId, user?.id, `${targetModule}:${saved.kind}`, next);
      writeCachedViews(user?.tenantId, user?.id, `${targetModule}:all`, next);
    },
  });
}

/** Updates an existing saved view by ID. */
export function useUpdateViewMutation() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateSavedViewPayload }) =>
      apiClient.patch<SavedTableView>(`/preferences/views/${encodeURIComponent(id)}`, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['preferences-views', user?.tenantId || 'system', user?.id || 'anon'],
      });
    },
  });
}

/** Deletes a saved view by ID and invalidates caches cleanly. */
export function useDeleteViewMutation(moduleKey?: string) {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);

  return useMutation({
    mutationFn: (id: string) =>
      apiClient.delete<{ deleted: boolean; id: string }>(`/preferences/views/${encodeURIComponent(id)}`),
    onSuccess: (_res, deletedId) => {
      void queryClient.invalidateQueries({
        queryKey: ['preferences-views', user?.tenantId || 'system', user?.id || 'anon'],
      });
      if (moduleKey) {
        for (const kind of ['all', 'table', 'filter'] as const) {
          const cacheKey = `${moduleKey}:${kind}`;
          const prev = readCachedViews(user?.tenantId, user?.id, cacheKey);
          if (prev.some((v) => v.id === deletedId)) {
            writeCachedViews(
              user?.tenantId,
              user?.id,
              cacheKey,
              prev.filter((v) => v.id !== deletedId),
            );
          }
        }
      }
    },
  });
}
