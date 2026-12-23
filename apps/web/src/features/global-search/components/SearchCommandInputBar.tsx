/**
 * @fileoverview Command Center Header Input Bar
 * @module features/global-search/components/SearchCommandInputBar
 */

import type { RefObject } from 'react';
import { Loader2, Search, SlidersHorizontal, X } from 'lucide-react';
import { Badge, Button } from '@elovira/ui';

interface SearchCommandInputBarProps {
  inputRef: RefObject<HTMLInputElement | null>;
  queryText: string;
  isOpen: boolean;
  isSearching: boolean;
  showFilters: boolean;
  activeFilterCount: number;
  activeDescendantId?: string;
  onChangeQuery: (value: string) => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  onToggleFilters: () => void;
  onClose: () => void;
}

/** Sticky command palette header containing autofocus combobox input, clear control, and filter toggle. */
export function SearchCommandInputBar({
  inputRef,
  queryText,
  isOpen,
  isSearching,
  showFilters,
  activeFilterCount,
  activeDescendantId,
  onChangeQuery,
  onKeyDown,
  onToggleFilters,
  onClose,
}: SearchCommandInputBarProps) {
  return (
    <div className="flex items-center gap-2 border-b border-border px-3 py-2.5">
      {isSearching ? (
        <Loader2 className="h-4 w-4 shrink-0 animate-spin text-primary" />
      ) : (
        <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
      )}
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-expanded={isOpen}
        aria-controls="global-search-listbox"
        aria-activedescendant={activeDescendantId}
        value={queryText}
        onChange={(e) => onChangeQuery(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Search patients, appointments, invoices, records, or pages..."
        className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
      />

      {queryText && (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label="Clear search query"
          onClick={() => {
            onChangeQuery('');
            inputRef.current?.focus();
          }}
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      )}

      <Button
        type="button"
        variant={showFilters || activeFilterCount > 0 ? 'secondary' : 'outline'}
        size="xs"
        onClick={onToggleFilters}
        className="h-7 gap-1 px-2 text-xs"
      >
        <SlidersHorizontal className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Filters</span>
        {activeFilterCount > 0 && (
          <Badge variant="default" className="h-4 px-1 text-[10px]">
            {activeFilterCount}
          </Badge>
        )}
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="xs"
        onClick={onClose}
        className="h-7 px-2 text-xs text-muted-foreground"
      >
        Esc
      </Button>
    </div>
  );
}
