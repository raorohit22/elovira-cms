/**
 * @fileoverview Command Center Initial View (Recent Searches, Viewed Records & Quick Access)
 * @module features/global-search/components/SearchInitialView
 */

import { Clock, Command, History, Loader2, Trash2 } from 'lucide-react';
import { Badge, Button, StatusBadge } from '@elovira/ui';
import { cn } from '@/lib/utils';
import type {
  CommandCenterPreferences,
  CommandDefinition,
  RecentSearchEntry,
  RecentViewedRecord,
} from '../types/global-search.types';
import { InitialCommandGroups } from './InitialCommandGroups';
import { EntityTypeIcon } from './search-entity-icons';

interface SearchInitialViewProps {
  recentSearches: readonly RecentSearchEntry[];
  recentlyViewed: readonly RecentViewedRecord[];
  commands: readonly CommandDefinition[];
  contextualCommands: readonly CommandDefinition[];
  preferences: CommandCenterPreferences;
  isLoadingRecent: boolean;
  isClearingHistory: boolean;
  activeOptionIndex: number;
  onSelectQuery: (queryText: string) => void;
  onClearHistory: () => void;
  onTogglePinCommand: (commandId: string) => void;
  onRemoveSavedSearch: (presetId: string) => void;
  onExecuteCommand: (command: CommandDefinition) => void;
  onNavigate: (href: string, openInNewTab?: boolean) => void;
  onHoverIndex: (index: number) => void;
}

/** Displays personalized shortcuts, recent queries, viewed clinic records, and quick commands. */
export function SearchInitialView({
  recentSearches,
  recentlyViewed,
  commands,
  contextualCommands,
  preferences,
  isLoadingRecent,
  isClearingHistory,
  activeOptionIndex,
  onSelectQuery,
  onClearHistory,
  onTogglePinCommand,
  onRemoveSavedSearch,
  onExecuteCommand,
  onNavigate,
  onHoverIndex,
}: SearchInitialViewProps) {
  const pinnedCommands = preferences.pinnedCommandIds
    .map((id) => commands.find((c) => c.id === id))
    .filter((c): c is CommandDefinition => Boolean(c));

  const quickSuggested = commands
    .filter((c) => !preferences.pinnedCommandIds.includes(c.id) && (c.group === 'creation' || c.group === 'workspace'))
    .slice(0, 6);

  let cursor = contextualCommands.length + pinnedCommands.length;

  return (
    <div className="divide-y divide-border/60">
      <InitialCommandGroups
        contextualCommands={contextualCommands}
        pinnedCommands={pinnedCommands}
        savedSearches={preferences.savedSearches}
        activeOptionIndex={activeOptionIndex}
        startCursor={0}
        onExecuteCommand={onExecuteCommand}
        onTogglePinCommand={onTogglePinCommand}
        onSelectQuery={onSelectQuery}
        onRemoveSavedSearch={onRemoveSavedSearch}
        onHoverIndex={onHoverIndex}
      />

      <section className="p-3">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            <History className="h-3.5 w-3.5" />
            Recent Searches
          </h3>
          {recentSearches.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={isClearingHistory}
              onClick={onClearHistory}
              className="h-6 gap-1 px-1.5 text-[11px] text-muted-foreground hover:text-destructive"
            >
              {isClearingHistory ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
              Clear history
            </Button>
          )}
        </div>

        {isLoadingRecent && recentSearches.length === 0 ? (
          <p className="py-1 text-xs text-muted-foreground">Loading search history...</p>
        ) : recentSearches.length === 0 ? (
          <p className="py-1 text-xs text-muted-foreground">
            Search by patient name, MRN, or command to build personal quick replay.
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {recentSearches.slice(0, 8).map((entry) => {
              const itemIndex = cursor++;
              const isActive = activeOptionIndex === itemIndex;
              return (
                <button
                  key={entry.id}
                  id={`gs-opt-${itemIndex}`}
                  role="option"
                  aria-selected={isActive}
                  type="button"
                  onMouseEnter={() => onHoverIndex(itemIndex)}
                  onClick={() => onSelectQuery(entry.queryText)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs transition-colors',
                    isActive
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border bg-muted/30 text-foreground hover:border-primary/40',
                  )}
                >
                  <Clock className="h-3 w-3 text-muted-foreground" />
                  <span className="max-w-[200px] truncate">{entry.queryText}</span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {recentlyViewed.length > 0 && (
        <section className="p-3">
          <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            Recently Viewed Records
          </h3>
          <div className="space-y-1">
            {recentlyViewed.slice(0, 6).map((rec) => {
              const itemIndex = cursor++;
              const isActive = activeOptionIndex === itemIndex;
              return (
                <button
                  key={rec.id}
                  id={`gs-opt-${itemIndex}`}
                  role="option"
                  aria-selected={isActive}
                  type="button"
                  onMouseEnter={() => onHoverIndex(itemIndex)}
                  onClick={(e) => onNavigate(rec.href, e.ctrlKey || e.metaKey)}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-sm border-l-2 px-2.5 py-1.5 text-left transition-colors',
                    isActive ? 'border-l-primary bg-primary/8' : 'border-l-transparent hover:bg-muted/50',
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <EntityTypeIcon entityType={rec.entityType} className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    <span className="truncate text-xs font-medium text-foreground">{rec.title}</span>
                    {rec.code && <Badge variant="outline" className="h-4 px-1 font-mono text-[10px]">{rec.code}</Badge>}
                  </span>
                  {rec.status && <StatusBadge status={rec.status} className="h-4 px-1.5 text-[10px]" />}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {quickSuggested.length > 0 && (
        <section className="p-3">
          <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            <Command className="h-3.5 w-3.5 text-primary" />
            Quick Commands
          </h3>
          <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
            {quickSuggested.map((cmd) => {
              const itemIndex = cursor++;
              const isActive = activeOptionIndex === itemIndex;
              return (
                <button
                  key={cmd.id}
                  id={`gs-opt-${itemIndex}`}
                  role="option"
                  aria-selected={isActive}
                  type="button"
                  onMouseEnter={() => onHoverIndex(itemIndex)}
                  onClick={() => onExecuteCommand(cmd)}
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-sm border px-2.5 py-2 text-left transition-colors',
                    isActive ? 'border-primary bg-primary/8' : 'border-border/70 bg-background hover:border-primary/40',
                  )}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-medium text-foreground">{cmd.title}</span>
                    <span className="block truncate text-[11px] text-muted-foreground">{cmd.subtitle}</span>
                  </span>
                  <Badge variant="outline" className="shrink-0 text-[10px] capitalize font-normal">{cmd.group}</Badge>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
