/**
 * @fileoverview Unified Enterprise Command Center Modal (Search, Commands, Universal ID Lookup & Personalization)
 * @module features/global-search/components/GlobalSearchCommandDialog
 */

import { useEffect, useMemo, useRef } from 'react';
import { ConfirmDialog, Dialog, DialogContent, DialogTitle } from '@elovira/ui';
import { INITIAL_SEARCH_FILTERS, useCommandCenterState } from '../hooks/useCommandCenterState';
import { DEFAULT_CATEGORY_COUNTS, mergeOperatorToken } from '../utils/search-command.utils';
import { SearchAdvancedFiltersBar } from './SearchAdvancedFiltersBar';
import { SearchCategoryTabs } from './SearchCategoryTabs';
import { SearchCommandInputBar } from './SearchCommandInputBar';
import { SearchInitialView } from './SearchInitialView';
import { SearchModeTabs } from './SearchModeTabs';
import { SearchOperatorHints } from './SearchOperatorHints';
import { SearchPersonalizeBar } from './SearchPersonalizeBar';
import { SearchResultsList } from './SearchResultsList';

/** Centered command palette combining Global Search, Command Registry, Universal ID Lookup, and Preferences. */
export function GlobalSearchCommandDialog() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const state = useCommandCenterState();
  const {
    isOpen, queryText, mode, setQueryText, setMode, closeSearch,
    filters, setFilters, effectiveFilters, showFilters, setShowFilters,
    safeActiveIndex, setActiveIndex, setExpandedCats, setResultLimit,
    pendingConfirmCmd, setPendingConfirmCmd, authorizedBranches, queryState,
    contextualCommands, allCommands, matchedCommands, lookupMatch,
    visibleBackendResults, orderedGroups, flatTargets, navigateToResult, runCommand,
  } = state;

  useEffect(() => {
    if (!isOpen) return;
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [isOpen]);

  const highlightTerms = useMemo(() => {
    if (queryState.searchData?.parsed?.freeTerms?.length) return queryState.searchData.parsed.freeTerms;
    return queryText.replace(/^>\s*/, '').trim().split(/\s+/).filter((t) => !t.includes(':'));
  }, [queryState.searchData, queryText]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' && flatTargets.length > 0) {
      event.preventDefault();
      setActiveIndex((safeActiveIndex + 1) % flatTargets.length);
    } else if (event.key === 'ArrowUp' && flatTargets.length > 0) {
      event.preventDefault();
      setActiveIndex((safeActiveIndex - 1 + flatTargets.length) % flatTargets.length);
    } else if (event.key === 'Enter' && flatTargets.length > 0) {
      const target = flatTargets[safeActiveIndex];
      if (!target) return;
      event.preventDefault();
      if (target.type === 'query') {
        setQueryText(target.value);
        setActiveIndex(0);
      } else if (target.type === 'command') {
        void runCommand(target.command);
      } else {
        navigateToResult(target.value, event.ctrlKey || event.metaKey);
      }
    }
  };

  const activeFilterCount =
    filters.entityTypes.length +
    filters.statuses.length +
    (filters.branchId ? 1 : 0) +
    (filters.dateRange !== 'all' ? 1 : 0);

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => (open ? null : closeSearch())}>
        <DialogContent
          showCloseButton={false}
          className="w-[95vw] sm:max-w-[92vw] lg:max-w-[1060px] xl:max-w-[1180px] h-[82vh] max-h-[88vh] flex flex-col gap-0 overflow-hidden p-0 rounded-md border-border shadow-2xl"
        >
          <DialogTitle className="sr-only">Elovira Enterprise Command Center</DialogTitle>
          <SearchCommandInputBar
            inputRef={inputRef}
            queryText={queryText}
            isOpen={isOpen}
            isSearching={queryState.isSearching}
            showFilters={showFilters}
            activeFilterCount={activeFilterCount}
            activeDescendantId={flatTargets.length > 0 ? `gs-opt-${safeActiveIndex}` : undefined}
            onChangeQuery={(val) => {
              setQueryText(val);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            onToggleFilters={() => setShowFilters((v) => !v)}
            onClose={closeSearch}
          />
          <SearchModeTabs
            mode={mode}
            detectedIntent={queryState.detectedIntent}
            hasQuery={Boolean(queryText.trim())}
            onChangeMode={(next) => {
              setMode(next);
              setActiveIndex(0);
            }}
          />
          {(mode === 'all' || mode === 'search') && (
            <>
              <SearchCategoryTabs
                activeCategory={effectiveFilters.category}
                counts={queryState.searchData?.categoryCounts ?? DEFAULT_CATEGORY_COUNTS}
                hasQueryOrFilters={queryState.hasActiveSearchCriteria}
                onSelectCategory={(category) => {
                  setFilters((prev) => ({ ...prev, category }));
                  setActiveIndex(0);
                }}
              />
              <SearchOperatorHints
                suggestions={queryState.suggestions}
                onApplyToken={(token) => {
                  setQueryText(mergeOperatorToken(queryText, token));
                  setActiveIndex(0);
                  inputRef.current?.focus();
                }}
              />
              <SearchAdvancedFiltersBar
                filters={filters}
                branches={authorizedBranches}
                isExpanded={showFilters}
                onChangeFilters={(next) => {
                  setFilters(next);
                  setActiveIndex(0);
                }}
                onClearAllFilters={() => {
                  setFilters((prev) => ({ ...INITIAL_SEARCH_FILTERS, category: prev.category }));
                  setActiveIndex(0);
                }}
              />
            </>
          )}
          <div id="global-search-listbox" role="listbox" aria-label="Command Center results" className="flex-1 min-h-[260px] overflow-y-auto">
            {!queryState.hasActiveSearchCriteria && mode !== 'commands' ? (
              <SearchInitialView
                recentSearches={queryState.recentSearches}
                recentlyViewed={queryState.recentlyViewed}
                commands={allCommands}
                contextualCommands={contextualCommands}
                preferences={queryState.preferences}
                isLoadingRecent={queryState.isLoadingRecent}
                isClearingHistory={queryState.isClearingHistory}
                activeOptionIndex={safeActiveIndex}
                onSelectQuery={(text) => {
                  setQueryText(text);
                  setActiveIndex(0);
                  inputRef.current?.focus();
                }}
                onClearHistory={() => queryState.clearRecentHistory()}
                onTogglePinCommand={queryState.togglePinCommand}
                onRemoveSavedSearch={queryState.removeSavedSearch}
                onExecuteCommand={(cmd) => void runCommand(cmd)}
                onNavigate={navigateToResult}
                onHoverIndex={setActiveIndex}
              />
            ) : (
              <SearchResultsList
                mode={mode}
                detectedIntent={queryState.detectedIntent}
                orderedGroups={orderedGroups}
                flatRecords={visibleBackendResults}
                matchedCommands={matchedCommands}
                lookupExactMatch={lookupMatch}
                pinnedCommandIds={queryState.preferences.pinnedCommandIds}
                activeCategory={effectiveFilters.category}
                highlightTerms={highlightTerms}
                isLoading={queryState.isSearching}
                isOffline={queryState.isOffline}
                error={queryState.searchError}
                partialFailures={queryState.searchData?.partialFailures ?? []}
                hasActiveFilters={activeFilterCount > 0 || effectiveFilters.category !== 'all'}
                activeOptionIndex={safeActiveIndex}
                onHoverIndex={setActiveIndex}
                onSelectHref={navigateToResult}
                onExecuteCommand={(cmd) => void runCommand(cmd)}
                onTogglePinCommand={queryState.togglePinCommand}
                onToggleCategoryExpand={(cat) => {
                  setExpandedCats((p) => ({ ...p, [cat]: !p[cat] }));
                  setResultLimit(80);
                }}
                onRetry={() => void queryState.refetchSearch()}
                onClearFilters={() => {
                  setFilters(INITIAL_SEARCH_FILTERS);
                  setActiveIndex(0);
                }}
              />
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted/30 px-3 py-1.5 text-[11px] text-muted-foreground">
            <div className="flex flex-wrap items-center gap-3">
              <span><kbd className="rounded border px-1 font-mono text-[10px]">↑↓</kbd> Navigate</span>
              <span><kbd className="rounded border px-1 font-mono text-[10px]">Enter</kbd> Execute</span>
              <span><kbd className="rounded border px-1 font-mono text-[10px]">Esc</kbd> Close</span>
              <SearchPersonalizeBar
                queryText={queryText}
                activeCategory={effectiveFilters.category}
                preferences={queryState.preferences}
                onSaveSearchPreset={queryState.saveSearchPreset}
                onUpdateShortcut={(key) => queryState.updatePreferences({ shortcutKey: key })}
              />
            </div>
            {queryState.searchData && queryState.hasActiveSearchCriteria && (
              <span className="tabular-nums">{queryState.searchData.total} matches ({queryState.searchData.timingMs}ms)</span>
            )}
          </div>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        isOpen={Boolean(pendingConfirmCmd)}
        onClose={() => setPendingConfirmCmd(null)}
        onConfirm={() => {
          const cmd = pendingConfirmCmd;
          setPendingConfirmCmd(null);
          if (cmd) void runCommand(cmd, true);
        }}
        title={pendingConfirmCmd?.title || 'Confirm Command'}
        description={pendingConfirmCmd?.confirmationText || 'Confirm executing this action.'}
        variant="default"
        confirmLabel="Confirm & Open"
      />
    </>
  );
}
