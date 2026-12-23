/**
 * @fileoverview Command Center Mode Switcher (`All | Search | Commands | ID Lookup`) & Intent Indicator
 * @module features/global-search/components/SearchModeTabs
 */

import { Command, Hash, Layers, Search, Sparkles } from 'lucide-react';
import { Badge } from '@elovira/ui';
import { cn } from '@/lib/utils';
import type { CommandCenterMode, SearchIntentType } from '../types/global-search.types';

interface SearchModeTabsProps {
  mode: CommandCenterMode;
  detectedIntent: SearchIntentType;
  hasQuery: boolean;
  onChangeMode: (mode: CommandCenterMode) => void;
}

const MODE_OPTIONS: ReadonlyArray<{
  id: CommandCenterMode;
  label: string;
  icon: typeof Layers;
}> = [
  { id: 'all', label: 'All', icon: Layers },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'commands', label: 'Commands', icon: Command },
  { id: 'lookup', label: 'ID Lookup', icon: Hash },
];

const INTENT_LABELS: Readonly<Record<SearchIntentType, string>> = {
  id_lookup: 'ID Match Detected',
  command: 'Command Intent',
  search: 'Record Search',
};

/** Displays manual capability switcher without blocking automatic intent detection. */
export function SearchModeTabs({
  mode,
  detectedIntent,
  hasQuery,
  onChangeMode,
}: SearchModeTabsProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 bg-muted/35 px-3 py-1.5">
      <div className="flex items-center gap-1" role="tablist" aria-label="Command Center Mode">
        {MODE_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const active = mode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeMode(opt.id)}
              className={cn(
                'inline-flex items-center gap-1 rounded-sm px-2.5 py-1 text-xs font-medium transition-colors',
                active
                  ? 'bg-background text-foreground shadow-xs border border-border'
                  : 'text-muted-foreground hover:bg-background/60 hover:text-foreground',
              )}
            >
              <Icon className="h-3 w-3" />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>

      {hasQuery && (
        <Badge variant="outline" className="h-5 gap-1 px-1.5 text-[10px] font-medium text-muted-foreground">
          <Sparkles className="h-2.5 w-2.5 text-primary" />
          {INTENT_LABELS[detectedIntent]}
        </Badge>
      )}
    </div>
  );
}
