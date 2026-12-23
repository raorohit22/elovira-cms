/**
 * @fileoverview Enterprise Command Center Controller Hook (Commands, Branch Context, Flat Keyboard Targets)
 * @module features/global-search/hooks/useCommandCenterState
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router';
import { usePermissions } from '@/hooks/use-permissions';
import { apiClient } from '@/lib/api-client';
import { useEnterpriseContext } from '@/store/enterprise-context';
import { useGlobalSearchStore } from '@/store/global-search';
import type { CommandDefinition } from '../types/global-search.types';
import { buildContextualCommands } from '../utils/contextual-commands';
import { buildAuthorizedNavigationIndex } from '../utils/navigation-search-index';
import {
  buildOrderedCategoryGroups,
  filterCommandDefinitions,
  type FlatOptionTarget,
} from '../utils/search-command.utils';
import { executeWorkspaceCommandAction } from '../utils/workspace-commands';
import { useGlobalSearchQuery, type GlobalSearchFiltersState } from './useGlobalSearchQuery';

export const INITIAL_SEARCH_FILTERS: GlobalSearchFiltersState = {
  category: 'all',
  entityTypes: [],
  statuses: [],
  branchId: '',
  dateRange: 'all',
};

/** Coordinates backend/contextual commands, branch filtering, grouped records & keyboard navigation. */
export function useCommandCenterState() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, hasPermission } = usePermissions();
  const selectedBranchId = useEnterpriseContext((s) => s.selectedBranchId);
  const { isOpen, queryText, mode, setQueryText, setMode, closeSearch } = useGlobalSearchStore();

  const [filters, setFilters] = useState<GlobalSearchFiltersState>(INITIAL_SEARCH_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({});
  const [resultLimit, setResultLimit] = useState(45);
  const [pendingConfirmCmd, setPendingConfirmCmd] = useState<CommandDefinition | null>(null);

  const canReadBranches = hasPermission('clinic:branches:read');
  const { data: branches = [] } = useQuery<Array<{ id: string; name: string; code: string }>>({
    queryKey: ['header-branches'],
    queryFn: () => apiClient.get('/clinic/branches'),
    enabled: isOpen && canReadBranches,
    staleTime: 60_000,
  });

  const authorizedBranches = useMemo(() => {
    if (user?.isSuperAdmin || !user?.allowedBranches || user.allowedBranches.includes('*')) return branches;
    return branches.filter((b) => user.allowedBranches!.includes(b.id));
  }, [branches, user]);

  const effectiveFilters = useMemo<GlobalSearchFiltersState>(
    () => ({ ...filters, branchId: filters.branchId || selectedBranchId || '' }),
    [filters, selectedBranchId],
  );

  const queryState = useGlobalSearchQuery(isOpen, queryText, effectiveFilters, mode, resultLimit);
  const contextualCommands = useMemo(
    () => buildContextualCommands(location.pathname, location.search, user),
    [location.pathname, location.search, user],
  );

  const allCommands = useMemo(() => {
    if (queryState.backendCommands.length > 0) return [...contextualCommands, ...queryState.backendCommands];
    const nav = buildAuthorizedNavigationIndex(user);
    return [
      ...contextualCommands,
      ...[...nav.quickActions, ...nav.routes].map<CommandDefinition>((item) => ({
        id: item.id,
        title: item.title,
        subtitle: item.subtitle,
        group: item.kind === 'quick_action' ? 'creation' : 'navigation',
        category: item.category,
        executionKind: 'navigate',
        actionKey: `nav.${item.id}`,
        path: item.path,
        keywords: item.keywords,
        requiredPermissions: [],
      })),
    ];
  }, [contextualCommands, queryState.backendCommands, user]);

  const matchedCommands = useMemo(
    () => filterCommandDefinitions(allCommands, queryText, effectiveFilters.category, mode === 'commands' ? 24 : 8),
    [allCommands, queryText, effectiveFilters.category, mode],
  );

  const lookupMatch = queryState.lookupData?.exactMatch ?? null;
  const showLookupBanner = (mode === 'lookup' || mode === 'all') && Boolean(lookupMatch);

  const visibleBackendResults = useMemo(() => {
    const raw = queryState.searchData?.results ?? [];
    if (effectiveFilters.category === 'all') {
      return raw.filter((r) => !(showLookupBanner && r.entityType === lookupMatch?.entityType && r.id === lookupMatch?.id));
    }
    return raw.filter((item) => item.category === effectiveFilters.category);
  }, [queryState.searchData, effectiveFilters.category, showLookupBanner, lookupMatch]);

  const orderedGroups = useMemo(
    () => buildOrderedCategoryGroups(visibleBackendResults, queryState.preferences.preferredCategories, expandedCats),
    [visibleBackendResults, queryState.preferences.preferredCategories, expandedCats],
  );

  const flatGroupedRecords = useMemo(
    () => (effectiveFilters.category === 'all' ? orderedGroups.flatMap((g) => g.displayed) : visibleBackendResults),
    [effectiveFilters.category, orderedGroups, visibleBackendResults],
  );

  const flatTargets = useMemo<FlatOptionTarget[]>(() => {
    if (!queryState.hasActiveSearchCriteria && mode !== 'commands') {
      const pinned = queryState.preferences.pinnedCommandIds
        .map((id) => allCommands.find((c) => c.id === id))
        .filter((c): c is CommandDefinition => Boolean(c));
      const quick = allCommands
        .filter((c) => !queryState.preferences.pinnedCommandIds.includes(c.id) && (c.group === 'creation' || c.group === 'workspace'))
        .slice(0, 6);
      return [
        ...contextualCommands.map((command) => ({ type: 'command' as const, command })),
        ...pinned.map((command) => ({ type: 'command' as const, command })),
        ...queryState.recentSearches.slice(0, 8).map((s) => ({ type: 'query' as const, value: s.queryText })),
        ...queryState.recentlyViewed.slice(0, 6).map((r) => ({ type: 'href' as const, value: r.href })),
        ...quick.map((command) => ({ type: 'command' as const, command })),
      ];
    }

    const targets: FlatOptionTarget[] = [];
    if (showLookupBanner && lookupMatch) targets.push({ type: 'href', value: lookupMatch.href });
    const recordTargets = (mode === 'all' || mode === 'search') ? flatGroupedRecords.map((r) => ({ type: 'href' as const, value: r.href })) : [];
    const cmdTargets = (mode === 'all' || mode === 'commands') ? matchedCommands.map((command) => ({ type: 'command' as const, command })) : [];

    return queryState.detectedIntent === 'command' && mode === 'all'
      ? [...targets, ...cmdTargets, ...recordTargets]
      : [...targets, ...recordTargets, ...cmdTargets];
  }, [
    queryState.hasActiveSearchCriteria, queryState.preferences.pinnedCommandIds, queryState.recentSearches,
    queryState.recentlyViewed, queryState.detectedIntent, mode, allCommands, contextualCommands,
    showLookupBanner, lookupMatch, flatGroupedRecords, matchedCommands,
  ]);

  const safeActiveIndex = flatTargets.length === 0 ? 0 : Math.min(activeIndex, flatTargets.length - 1);

  useEffect(() => {
    document.getElementById(`gs-opt-${safeActiveIndex}`)?.scrollIntoView({ block: 'nearest' });
  }, [safeActiveIndex]);

  const navigateToResult = useCallback(
    (href: string, openInNewTab = false) => {
      const cleanedQuery = queryText.trim();
      if (cleanedQuery.length >= 2) {
        queryState.saveRecentSearch({ queryText: cleanedQuery, category: effectiveFilters.category, resultCount: queryState.searchData?.total ?? visibleBackendResults.length });
      }
      if (openInNewTab && typeof window !== 'undefined') {
        window.open(href, '_blank', 'noopener,noreferrer');
        return;
      }
      closeSearch();
      navigate(href);
    },
    [queryText, effectiveFilters.category, queryState, visibleBackendResults.length, closeSearch, navigate],
  );

  const runCommand = useCallback(
    async (command: CommandDefinition, confirmed = false) => {
      if (command.requiresConfirmation && !confirmed) {
        setPendingConfirmCmd(command);
        return;
      }
      if (command.executionKind === 'client_action') {
        const handled = await executeWorkspaceCommandAction(command.actionKey, authorizedBranches, (p) => { closeSearch(); navigate(p); });
        if (handled && command.id.startsWith('cmd_')) {
          void queryState.executeBackendCommand({ commandId: command.id, confirmed: true }).catch(() => undefined);
        }
        return;
      }
      if (command.id.startsWith('cmd_')) {
        void queryState.executeBackendCommand({ commandId: command.id, confirmed: true }).catch(() => undefined);
      }
      if (command.path) navigateToResult(command.path);
    },
    [authorizedBranches, closeSearch, navigate, navigateToResult, queryState],
  );

  return {
    isOpen, queryText, mode, setQueryText, setMode, closeSearch,
    filters, setFilters, effectiveFilters, showFilters, setShowFilters,
    activeIndex, safeActiveIndex, setActiveIndex,
    setExpandedCats, setResultLimit, pendingConfirmCmd, setPendingConfirmCmd,
    authorizedBranches, queryState, contextualCommands, allCommands, matchedCommands,
    lookupMatch, visibleBackendResults, orderedGroups, flatTargets,
    navigateToResult, runCommand,
  };
}
