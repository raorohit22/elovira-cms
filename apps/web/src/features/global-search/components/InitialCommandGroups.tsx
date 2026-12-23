/**
 * @fileoverview Pinned, Contextual & Saved Search Sections for Command Center Initial View
 * @module features/global-search/components/InitialCommandGroups
 */

import { Bookmark, Pin, PinOff, Zap } from 'lucide-react';
import { Badge, Button } from '@elovira/ui';
import { cn } from '@/lib/utils';
import type { CommandDefinition, SavedSearchPreset } from '../types/global-search.types';

interface InitialCommandGroupsProps {
  contextualCommands: readonly CommandDefinition[];
  pinnedCommands: readonly CommandDefinition[];
  savedSearches: readonly SavedSearchPreset[];
  activeOptionIndex: number;
  startCursor: number;
  onExecuteCommand: (command: CommandDefinition) => void;
  onTogglePinCommand: (commandId: string) => void;
  onSelectQuery: (queryText: string) => void;
  onRemoveSavedSearch: (presetId: string) => void;
  onHoverIndex: (index: number) => void;
}

/** Renders contextual page actions, pinned commands, and saved search presets in the initial view. */
export function InitialCommandGroups({
  contextualCommands,
  pinnedCommands,
  savedSearches,
  activeOptionIndex,
  startCursor,
  onExecuteCommand,
  onTogglePinCommand,
  onSelectQuery,
  onRemoveSavedSearch,
  onHoverIndex,
}: InitialCommandGroupsProps) {
  let cursor = startCursor;

  return (
    <>
      {contextualCommands.length > 0 && (
        <section className="p-3 bg-primary/5">
          <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-primary">
            <Zap className="h-3.5 w-3.5" />
            Contextual Actions (Current Record)
          </h3>
          <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
            {contextualCommands.map((cmd) => {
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
                    isActive ? 'border-primary bg-primary/10' : 'border-primary/25 bg-background hover:border-primary/60',
                  )}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-medium text-foreground">{cmd.title}</span>
                    <span className="block truncate text-[11px] text-muted-foreground">{cmd.subtitle}</span>
                  </span>
                  <Badge variant="outline" className="shrink-0 text-[10px]">Context</Badge>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {pinnedCommands.length > 0 && (
        <section className="p-3">
          <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            <Pin className="h-3.5 w-3.5 text-primary" />
            Pinned Commands
          </h3>
          <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
            {pinnedCommands.map((cmd) => {
              const itemIndex = cursor++;
              const isActive = activeOptionIndex === itemIndex;
              return (
                <div
                  key={cmd.id}
                  className={cn(
                    'flex items-center justify-between gap-1.5 rounded-sm border px-2.5 py-1.5 transition-colors',
                    isActive ? 'border-primary bg-primary/8' : 'border-border/70 bg-background hover:border-primary/40',
                  )}
                >
                  <button
                    id={`gs-opt-${itemIndex}`}
                    role="option"
                    aria-selected={isActive}
                    type="button"
                    onMouseEnter={() => onHoverIndex(itemIndex)}
                    onClick={() => onExecuteCommand(cmd)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <span className="block truncate text-xs font-medium text-foreground">{cmd.title}</span>
                    <span className="block truncate text-[11px] text-muted-foreground">{cmd.subtitle}</span>
                  </button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    title="Unpin command"
                    onClick={() => onTogglePinCommand(cmd.id)}
                    className="h-6 w-6 shrink-0 text-primary"
                  >
                    <PinOff className="h-3 w-3" />
                  </Button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {savedSearches.length > 0 && (
        <section className="p-3">
          <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            <Bookmark className="h-3.5 w-3.5 text-primary" />
            Saved Searches
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {savedSearches.map((preset) => (
              <div
                key={preset.id}
                className="inline-flex items-center gap-1 rounded-sm border border-border bg-muted/30 px-2 py-0.5 text-xs"
              >
                <button
                  type="button"
                  onClick={() => onSelectQuery(preset.queryText)}
                  className="font-medium text-foreground hover:text-primary"
                >
                  {preset.label}
                </button>
                <button
                  type="button"
                  aria-label={`Delete saved search ${preset.label}`}
                  onClick={() => onRemoveSavedSearch(preset.id)}
                  className="ml-1 text-muted-foreground hover:text-destructive"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
