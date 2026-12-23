/**
 * @fileoverview Operator Autocomplete & Quick Syntax Strip
 * @module features/global-search/components/SearchOperatorHints
 */

import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SearchSuggestionItem } from '../types/global-search.types';

interface SearchOperatorHintsProps {
  suggestions: readonly SearchSuggestionItem[];
  onApplyToken: (token: string) => void;
}

/** Displays clickable non-PHI search operators and human-readable status, branch, and date completions. */
export function SearchOperatorHints({
  suggestions,
  onApplyToken,
}: SearchOperatorHintsProps) {
  if (suggestions.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5 border-b border-border/60 bg-muted/25 px-3 py-1.5 text-[11px]">
      <span className="inline-flex items-center gap-1 font-medium text-muted-foreground mr-0.5">
        <Sparkles className="h-3 w-3 text-primary" />
        Filters &amp; Operators:
      </span>
      {suggestions.slice(0, 7).map((item) => (
        <button
          key={item.id}
          type="button"
          title={item.description}
          onClick={() => onApplyToken(item.token)}
          className={cn(
            'inline-flex items-center gap-1 rounded border border-border/80 bg-background px-2 py-0.5 text-[11px] text-foreground transition-colors hover:border-primary/50 hover:bg-primary/5 hover:text-primary',
            item.kind === 'operator' ? 'font-mono' : 'font-sans font-medium',
          )}
        >
          <span>{item.label}</span>
        </button>
      ))}
    </div>
  );
}
