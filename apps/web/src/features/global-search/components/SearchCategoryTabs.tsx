/**
 * @fileoverview Permission-Filtered Search Category Tab Bar with Live Result Counts
 * @module features/global-search/components/SearchCategoryTabs
 */

import { cn } from '@/lib/utils';
import { usePermissions } from '@/hooks/use-permissions';
import {
  GLOBAL_SEARCH_CATEGORIES,
  type GlobalSearchCategory,
} from '../types/global-search.types';

interface SearchCategoryTabsProps {
  activeCategory: GlobalSearchCategory;
  counts: Record<GlobalSearchCategory, number>;
  hasQueryOrFilters: boolean;
  onSelectCategory: (category: GlobalSearchCategory) => void;
}

/** Horizontal category switcher hiding domains the authenticated user cannot access. */
export function SearchCategoryTabs({
  activeCategory,
  counts,
  hasQueryOrFilters,
  onSelectCategory,
}: SearchCategoryTabsProps) {
  const { hasAnyPermission } = usePermissions();

  const visibleTabs = GLOBAL_SEARCH_CATEGORIES.filter((tab) => {
    if (!tab.requiredAnyPermissions || tab.requiredAnyPermissions.length === 0) {
      return true;
    }
    return hasAnyPermission(tab.requiredAnyPermissions);
  });

  return (
    <div
      role="tablist"
      aria-label="Search categories"
      className="flex items-center gap-1 overflow-x-auto border-b border-border/70 px-3 py-1.5 no-scrollbar"
    >
      {visibleTabs.map((tab) => {
        const isActive = activeCategory === tab.id;
        const count = counts[tab.id] ?? 0;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectCategory(tab.id)}
            className={cn(
              'inline-flex shrink-0 items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-medium transition-colors',
              isActive
                ? 'bg-primary text-primary-foreground shadow-2xs'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            <span>{tab.label}</span>
            {hasQueryOrFilters && (
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.2 text-[10px] font-semibold tabular-nums',
                  isActive
                    ? 'bg-primary-foreground/20 text-primary-foreground'
                    : 'bg-muted text-muted-foreground',
                )}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
