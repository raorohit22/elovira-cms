/**
 * @fileoverview Unified Command Center Results List (Intent-Aware Records, Commands, Lookup & Expandable Groups)
 * @module features/global-search/components/SearchResultsList
 */

import { AlertTriangle, ChevronDown, ChevronRight, Command, Hash, Pin, PinOff, RefreshCw, SearchX, WifiOff } from 'lucide-react';
import { Alert, AlertDescription, Badge, Button, Skeleton } from '@elovira/ui';
import { cn } from '@/lib/utils';
import {
  GLOBAL_SEARCH_CATEGORIES,
  type CommandCenterMode,
  type CommandDefinition,
  type GlobalSearchCategory,
  type SearchIntentType,
  type SearchResultItem,
} from '../types/global-search.types';
import { renderHighlightedText } from '../utils/highlight-matches';
import type { CategoryGroupSlice } from '../utils/search-command.utils';
import { SearchResultRow } from './SearchResultRow';

interface SearchResultsListProps {
  mode: CommandCenterMode;
  detectedIntent: SearchIntentType;
  orderedGroups: readonly CategoryGroupSlice[];
  flatRecords: readonly SearchResultItem[];
  matchedCommands: readonly CommandDefinition[];
  lookupExactMatch: SearchResultItem | null;
  pinnedCommandIds: readonly string[];
  activeCategory: GlobalSearchCategory;
  highlightTerms: readonly string[];
  isLoading: boolean;
  isOffline: boolean;
  error: unknown;
  partialFailures: readonly string[];
  hasActiveFilters: boolean;
  activeOptionIndex: number;
  onHoverIndex: (idx: number) => void;
  onSelectHref: (href: string, openInNewTab?: boolean) => void;
  onExecuteCommand: (command: CommandDefinition) => void;
  onTogglePinCommand: (commandId: string) => void;
  onToggleCategoryExpand: (category: string) => void;
  onRetry: () => void;
  onClearFilters: () => void;
}

const CATEGORY_TITLES: Readonly<Record<Exclude<GlobalSearchCategory, 'all'>, string>> = Object.fromEntries(
  GLOBAL_SEARCH_CATEGORIES.filter((c) => c.id !== 'all').map((c) => [c.id, c.label]),
) as Record<Exclude<GlobalSearchCategory, 'all'>, string>;

/** Renders synchronized ID Lookup hits, Command Palette actions, and expandable Record Category groups. */
export function SearchResultsList({
  mode,
  detectedIntent,
  orderedGroups,
  flatRecords,
  matchedCommands,
  lookupExactMatch,
  pinnedCommandIds,
  activeCategory,
  highlightTerms,
  isLoading,
  isOffline,
  error,
  partialFailures,
  hasActiveFilters,
  activeOptionIndex,
  onHoverIndex,
  onSelectHref,
  onExecuteCommand,
  onTogglePinCommand,
  onToggleCategoryExpand,
  onRetry,
  onClearFilters,
}: SearchResultsListProps) {
  let flatCursor = 0;

  const showLookup = (mode === 'lookup' || mode === 'all') && Boolean(lookupExactMatch);
  const showRecords = mode === 'all' || mode === 'search';
  const showCommands = (mode === 'all' || mode === 'commands') && matchedCommands.length > 0;
  const hasAnyRecords = activeCategory === 'all' ? orderedGroups.length > 0 : flatRecords.length > 0;

  if (isLoading && !lookupExactMatch && !hasAnyRecords && !showCommands) {
    return (
      <div className="space-y-2 p-3" aria-busy="true" aria-label="Searching command center">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 rounded-sm border border-border/50 p-2.5">
            <Skeleton className="h-7 w-7 rounded-sm" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-3.5 w-48" />
              <Skeleton className="h-2.5 w-72" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const renderCommandsSection = () => {
    if (!showCommands) return null;
    return (
      <section key="commands-section" className="py-1.5">
        <div className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Commands &amp; Navigation ({matchedCommands.length})
        </div>
        <div>
          {matchedCommands.map((cmd) => {
            const idx = flatCursor++;
            const isActive = activeOptionIndex === idx;
            const isPinned = pinnedCommandIds.includes(cmd.id);
            return (
              <div
                key={cmd.id}
                className={cn(
                  'flex items-center justify-between gap-2 border-l-2 px-3 py-1.5 transition-colors',
                  isActive ? 'border-l-primary bg-primary/8' : 'border-l-transparent hover:bg-muted/60',
                )}
              >
                <button
                  id={`gs-opt-${idx}`}
                  role="option"
                  aria-selected={isActive}
                  type="button"
                  onMouseEnter={() => onHoverIndex(idx)}
                  onClick={() => onExecuteCommand(cmd)}
                  className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                >
                  <Command className="h-3.5 w-3.5 shrink-0 text-primary" />
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-medium text-foreground">
                      {renderHighlightedText(cmd.title, highlightTerms)}
                    </span>
                    <span className="block truncate text-[11px] text-muted-foreground">{cmd.subtitle}</span>
                  </span>
                </button>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Badge variant="outline" className="text-[10px] capitalize font-normal">
                    {cmd.executionKind === 'client_action' ? 'Action' : cmd.group}
                  </Badge>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    title={isPinned ? 'Unpin command' : 'Pin command'}
                    onClick={() => onTogglePinCommand(cmd.id)}
                    className={cn('h-6 w-6', isPinned ? 'text-primary' : 'text-muted-foreground')}
                  >
                    {isPinned ? <PinOff className="h-3 w-3" /> : <Pin className="h-3 w-3" />}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  const renderRecordsSection = () => {
    if (!showRecords || !hasAnyRecords) return null;
    if (activeCategory !== 'all') {
      return (
        <section key="flat-records" className="py-1.5">
          {flatRecords.map((item) => {
            const idx = flatCursor++;
            return (
              <SearchResultRow
                key={`${item.entityType}-${item.id}`}
                item={item}
                optionId={`gs-opt-${idx}`}
                isActive={activeOptionIndex === idx}
                highlightTerms={highlightTerms}
                onHover={() => onHoverIndex(idx)}
                onSelect={onSelectHref}
              />
            );
          })}
        </section>
      );
    }

    return orderedGroups.map((group) => (
      <section key={group.category} className="py-1.5">
        <div className="flex items-center justify-between px-3 py-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {CATEGORY_TITLES[group.category] || group.category} ({group.totalCount})
          </span>
          {(group.hiddenCount > 0 || (group.isExpanded && group.totalCount > 4)) && (
            <button
              type="button"
              onClick={() => onToggleCategoryExpand(group.category)}
              className="inline-flex items-center gap-0.5 text-[11px] font-medium text-primary hover:underline"
            >
              {group.isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
              {group.isExpanded ? 'Collapse' : `Expand (+${group.hiddenCount} more)`}
            </button>
          )}
        </div>
        <div>
          {group.displayed.map((item) => {
            const idx = flatCursor++;
            return (
              <SearchResultRow
                key={`${item.entityType}-${item.id}`}
                item={item}
                optionId={`gs-opt-${idx}`}
                isActive={activeOptionIndex === idx}
                highlightTerms={highlightTerms}
                onHover={() => onHoverIndex(idx)}
                onSelect={onSelectHref}
              />
            );
          })}
        </div>
      </section>
    ));
  };

  const noResults = !showLookup && !hasAnyRecords && !showCommands;

  return (
    <div className="divide-y divide-border/60">
      {isOffline && (
        <Alert className="rounded-none border-x-0 border-t-0 bg-amber-50/70 dark:bg-amber-950/30 py-2">
          <WifiOff className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-xs">
            Offline mode — showing local navigation and workspace commands only.
          </AlertDescription>
        </Alert>
      )}

      {Boolean(error) && !isOffline && (
        <div className="flex items-center justify-between gap-2 bg-destructive/5 px-3 py-2 text-xs text-destructive">
          <span className="flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            Unable to complete live server query right now.
          </span>
          <Button type="button" variant="outline" size="xs" onClick={onRetry} className="h-6 gap-1 text-[11px]">
            <RefreshCw className="h-3 w-3" /> Retry
          </Button>
        </div>
      )}

      {partialFailures.length > 0 && hasAnyRecords && (
        <div className="bg-amber-50/60 dark:bg-amber-950/20 px-3 py-1 text-[11px] text-amber-700 dark:text-amber-300">
          Partial results loaded ({partialFailures.join(', ')} unavailable).
        </div>
      )}

      {showLookup && lookupExactMatch && (
        <section className="py-1.5 bg-primary/5">
          <div className="flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-primary">
            <Hash className="h-3 w-3" /> Exact Universal ID Match
          </div>
          <SearchResultRow
            key={`lookup-${lookupExactMatch.id}`}
            item={lookupExactMatch}
            optionId={`gs-opt-${flatCursor++}`}
            isActive={activeOptionIndex === flatCursor - 1}
            highlightTerms={highlightTerms}
            onHover={() => onHoverIndex(flatCursor - 1)}
            onSelect={onSelectHref}
          />
        </section>
      )}

      {noResults && !isLoading && (
        <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
          <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <SearchX className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold text-foreground">
            {mode === 'lookup' ? 'No exact identifier match found' : 'No matching records or commands found'}
          </p>
          <p className="mt-1 max-w-md text-xs text-muted-foreground">
            {mode === 'lookup'
              ? 'Verify the exact MRN, Appointment ID, Invoice ID, Prescription RX, or Lab Order number and your permissions.'
              : 'Try searching by patient MRN, name, command ("create appointment"), or clear active filters.'}
          </p>
          {hasActiveFilters && (
            <Button type="button" variant="outline" size="sm" onClick={onClearFilters} className="mt-3 h-7 text-xs">
              Reset active filters
            </Button>
          )}
        </div>
      )}

      {detectedIntent === 'command' && mode === 'all' ? (
        <>
          {renderCommandsSection()}
          {renderRecordsSection()}
        </>
      ) : (
        <>
          {renderRecordsSection()}
          {renderCommandsSection()}
        </>
      )}
    </div>
  );
}
