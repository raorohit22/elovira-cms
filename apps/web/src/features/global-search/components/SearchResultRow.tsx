/**
 * @fileoverview Dense Structured Search Result Row with Highlighting & Quick Actions
 * @module features/global-search/components/SearchResultRow
 */

import { CornerDownLeft, ArrowUpRight } from 'lucide-react';
import { Badge, Button, StatusBadge } from '@elovira/ui';
import { cn } from '@/lib/utils';
import {
  ENTITY_TYPE_LABELS,
  type SearchResultItem,
} from '../types/global-search.types';
import { renderHighlightedText } from '../utils/highlight-matches';
import { EntityTypeIcon } from './search-entity-icons';

interface SearchResultRowProps {
  item: SearchResultItem;
  optionId: string;
  isActive: boolean;
  highlightTerms: readonly string[];
  onHover: () => void;
  onSelect: (href: string, openInNewTab?: boolean) => void;
}

/** Single compact command palette row displaying primary match, metadata, status, and contextual actions. */
export function SearchResultRow({
  item,
  optionId,
  isActive,
  highlightTerms,
  onHover,
  onSelect,
}: SearchResultRowProps) {
  const typeLabel = ENTITY_TYPE_LABELS[item.entityType] || item.entityType;
  const secondaryActions = item.actions.filter((a) => a.intent !== 'primary').slice(0, 2);

  return (
    <div
      id={optionId}
      role="option"
      aria-selected={isActive}
      onMouseEnter={onHover}
      onClick={(event) => onSelect(item.href, event.ctrlKey || event.metaKey)}
      className={cn(
        'group flex cursor-pointer items-start justify-between gap-2.5 rounded-sm border-l-2 px-3 py-2 transition-colors',
        isActive
          ? 'border-l-primary bg-primary/8 text-foreground'
          : 'border-l-transparent hover:bg-muted/60',
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <span
          className={cn(
            'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border',
            isActive
              ? 'border-primary/30 bg-primary/15 text-primary'
              : 'border-border bg-muted/40 text-muted-foreground',
          )}
        >
          <EntityTypeIcon entityType={item.entityType} className="h-3.5 w-3.5" />
        </span>

        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate text-[13px] font-semibold text-foreground">
              {renderHighlightedText(item.title, highlightTerms)}
            </span>
            <Badge
              variant="outline"
              className="h-4 rounded-[3px] px-1.5 text-[10px] font-medium text-muted-foreground"
            >
              {typeLabel}
            </Badge>
            {item.code && (
              <span className="rounded bg-muted px-1.5 py-0.2 font-mono text-[10px] font-medium text-foreground">
                {renderHighlightedText(item.code, highlightTerms)}
              </span>
            )}
            {item.status && (
              <StatusBadge status={item.status} className="h-4 px-1.5 text-[10px]" />
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-muted-foreground">
            {item.subtitle && (
              <span className="truncate max-w-[540px]">
                {renderHighlightedText(item.subtitle, highlightTerms)}
              </span>
            )}
            {item.metadata.slice(0, 3).map((meta) => (
              <span key={meta.label} className="inline-flex items-center gap-1">
                <span className="text-muted-foreground/75">{meta.label}:</span>
                <span className="font-medium text-foreground/85">{meta.value}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <div
        className="flex shrink-0 items-center gap-1 self-center"
        onClick={(e) => e.stopPropagation()}
      >
        {secondaryActions.map((act) => (
          <Button
            key={act.id}
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => onSelect(act.href)}
            className="hidden sm:inline-flex h-6 px-1.5 text-[11px] text-muted-foreground hover:text-primary"
          >
            {act.label}
            <ArrowUpRight className="ml-0.5 h-3 w-3" />
          </Button>
        ))}

        {isActive && (
          <span className="hidden md:inline-flex items-center gap-0.5 rounded border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            <CornerDownLeft className="h-2.5 w-2.5" />
          </span>
        )}
      </div>
    </div>
  );
}
