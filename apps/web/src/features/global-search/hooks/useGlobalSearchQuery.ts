/**
 * @fileoverview Debounced Global Search, Universal ID Lookup, Commands & Personalization Query Hook
 * @module features/global-search/hooks/useGlobalSearchQuery
 */

import { useEffect, useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useGlobalSearchStore } from '@/store/global-search';
import type {
  CommandCatalogResponse,
  CommandCenterMode,
  CommandCenterPreferences,
  ExecuteCommandPayload,
  ExecuteCommandResponse,
  GlobalSearchCategory,
  GlobalSearchEntityType,
  GlobalSearchResponse,
  RecentSearchContextResponse,
  SavedSearchPreset,
  SearchDateRangePreset,
  SearchSuggestionsResponse,
  UniversalLookupResponse,
} from '../types/global-search.types';
import { detectClientSearchIntent } from '../utils/search-command.utils';

export interface GlobalSearchFiltersState {
  category: GlobalSearchCategory;
  entityTypes: GlobalSearchEntityType[];
  statuses: string[];
  branchId: string;
  dateRange: SearchDateRangePreset;
}

function buildSearchEndpoint(
  query: string,
  filters: GlobalSearchFiltersState,
  limitPerCategory: number,
  limit: number,
): string {
  const params = new URLSearchParams();
  if (query.trim()) params.set('q', query.trim());
  if (filters.category !== 'all') params.set('category', filters.category);
  if (filters.entityTypes.length > 0) params.set('entityTypes', filters.entityTypes.join(','));
  if (filters.statuses.length > 0) params.set('statuses', filters.statuses.join(','));
  if (filters.branchId) params.set('branchId', filters.branchId);
  if (filters.dateRange !== 'all') params.set('dateRange', filters.dateRange);
  params.set('fuzzy', 'true');
  params.set('limitPerCategory', String(limitPerCategory));
  params.set('limit', String(limit));
  return `/search/global?${params.toString()}`;
}

export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

/** Coordinates search, exact ID lookup, command catalog execution, and user preference sync. */
export function useGlobalSearchQuery(
  isOpen: boolean,
  rawQuery: string,
  filters: GlobalSearchFiltersState,
  mode: CommandCenterMode,
  resultLimit = 45,
) {
  const queryClient = useQueryClient();
  const setShortcutKey = useGlobalSearchStore((s) => s.setShortcutKey);
  const debouncedQuery = useDebouncedValue(rawQuery, 180);
  const debouncedSuggestQuery = useDebouncedValue(rawQuery, 110);
  const detectedIntent = detectClientSearchIntent(rawQuery);
  const cleanLookupToken = debouncedQuery.trim();

  const hasActiveSearchCriteria = Boolean(
    debouncedQuery.trim() ||
      filters.entityTypes.length > 0 ||
      filters.statuses.length > 0 ||
      filters.branchId ||
      filters.dateRange !== 'all',
  );

  const shouldSearchRecords =
    isOpen && hasActiveSearchCriteria && (mode === 'all' || mode === 'search');
  const shouldLookupId =
    isOpen &&
    Boolean(cleanLookupToken) &&
    !cleanLookupToken.includes(' ') &&
    (mode === 'lookup' || (mode === 'all' && detectedIntent === 'id_lookup'));

  const limitPerCat = resultLimit > 45 ? 16 : 6;

  const searchQuery = useQuery<GlobalSearchResponse>({
    queryKey: ['global-search', debouncedQuery, filters, resultLimit],
    queryFn: ({ signal }) =>
      apiClient.get<GlobalSearchResponse>(
        buildSearchEndpoint(debouncedQuery, filters, limitPerCat, resultLimit),
        { signal },
      ),
    enabled: shouldSearchRecords,
    placeholderData: keepPreviousData,
    staleTime: 15_000,
    retry: 1,
  });

  const lookupQuery = useQuery<UniversalLookupResponse>({
    queryKey: ['global-search-lookup', cleanLookupToken],
    queryFn: ({ signal }) =>
      apiClient.get<UniversalLookupResponse>(
        `/search/lookup?identifier=${encodeURIComponent(cleanLookupToken)}`,
        { signal },
      ),
    enabled: shouldLookupId,
    staleTime: 10_000,
    retry: false,
  });

  const commandsQuery = useQuery<CommandCatalogResponse>({
    queryKey: ['global-search-commands'],
    queryFn: ({ signal }) => apiClient.get<CommandCatalogResponse>('/search/commands', { signal }),
    enabled: isOpen,
    staleTime: 60_000,
  });

  const prefsQuery = useQuery<CommandCenterPreferences>({
    queryKey: ['global-search-preferences'],
    queryFn: ({ signal }) => apiClient.get<CommandCenterPreferences>('/search/preferences', { signal }),
    enabled: isOpen,
    staleTime: 60_000,
  });

  useEffect(() => {
    if (prefsQuery.data?.shortcutKey) {
      setShortcutKey(prefsQuery.data.shortcutKey);
    }
  }, [prefsQuery.data?.shortcutKey, setShortcutKey]);

  const suggestionsQuery = useQuery<SearchSuggestionsResponse>({
    queryKey: ['global-search-suggestions', debouncedSuggestQuery],
    queryFn: ({ signal }) => {
      const qs = debouncedSuggestQuery.trim()
        ? `?q=${encodeURIComponent(debouncedSuggestQuery.trim())}`
        : '';
      return apiClient.get<SearchSuggestionsResponse>(`/search/suggestions${qs}`, { signal });
    },
    enabled: isOpen && mode !== 'commands',
    staleTime: 60_000,
  });

  const recentQuery = useQuery<RecentSearchContextResponse>({
    queryKey: ['global-search-recent'],
    queryFn: ({ signal }) => apiClient.get<RecentSearchContextResponse>('/search/recent', { signal }),
    enabled: isOpen,
    staleTime: 20_000,
  });

  const saveSearchMutation = useMutation({
    mutationFn: (payload: { queryText: string; category: GlobalSearchCategory; resultCount: number }) =>
      apiClient.post('/search/recent', payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['global-search-recent'] }),
  });

  const clearHistoryMutation = useMutation({
    mutationFn: () => apiClient.delete('/search/recent'),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['global-search-recent'] }),
  });

  const savePrefsMutation = useMutation({
    mutationFn: (patch: Partial<CommandCenterPreferences>) =>
      apiClient.put<CommandCenterPreferences>('/search/preferences', patch),
    onSuccess: (updated) => {
      queryClient.setQueryData(['global-search-preferences'], updated);
      if (updated.shortcutKey) setShortcutKey(updated.shortcutKey);
    },
  });

  const executeCommandMutation = useMutation({
    mutationFn: (payload: ExecuteCommandPayload) =>
      apiClient.post<ExecuteCommandResponse>('/search/commands/execute', payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['global-search-preferences'] }),
  });

  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
  const preferences: CommandCenterPreferences = prefsQuery.data ?? {
    pinnedCommandIds: [],
    recentCommands: [],
    savedSearches: [],
    preferredCategories: ['patients', 'appointments', 'clinical', 'staff', 'finance', 'administration', 'other'],
    shortcutKey: 'k',
  };

  const togglePinCommand = (commandId: string) => {
    const pinned = preferences.pinnedCommandIds.includes(commandId)
      ? preferences.pinnedCommandIds.filter((id) => id !== commandId)
      : [commandId, ...preferences.pinnedCommandIds].slice(0, 12);
    savePrefsMutation.mutate({ pinnedCommandIds: pinned });
  };

  const saveSearchPreset = (label: string, queryText: string, category: GlobalSearchCategory) => {
    const nextPreset: SavedSearchPreset = {
      id: `ss_${Date.now().toString(36)}`,
      label: label.trim() || queryText.trim(),
      queryText: queryText.trim(),
      category,
      filters: {},
      createdAt: new Date().toISOString(),
    };
    savePrefsMutation.mutate({ savedSearches: [nextPreset, ...preferences.savedSearches].slice(0, 20) });
  };

  const removeSavedSearch = (presetId: string) => {
    savePrefsMutation.mutate({
      savedSearches: preferences.savedSearches.filter((s) => s.id !== presetId),
    });
  };

  return {
    debouncedQuery,
    detectedIntent,
    hasActiveSearchCriteria,
    searchData: searchQuery.data,
    isSearching: searchQuery.isFetching || lookupQuery.isFetching,
    searchError: searchQuery.error,
    refetchSearch: searchQuery.refetch,
    lookupData: lookupQuery.data,
    isLookingUp: lookupQuery.isFetching,
    backendCommands: commandsQuery.data?.commands ?? [],
    suggestions: suggestionsQuery.data?.suggestions ?? [],
    recentSearches: recentQuery.data?.recentSearches ?? [],
    recentlyViewed: recentQuery.data?.recentlyViewed ?? [],
    preferences,
    isLoadingRecent: recentQuery.isLoading,
    saveRecentSearch: saveSearchMutation.mutate,
    clearRecentHistory: clearHistoryMutation.mutate,
    isClearingHistory: clearHistoryMutation.isPending,
    togglePinCommand,
    saveSearchPreset,
    removeSavedSearch,
    updatePreferences: savePrefsMutation.mutate,
    executeBackendCommand: executeCommandMutation.mutateAsync,
    isOffline,
  };
}
