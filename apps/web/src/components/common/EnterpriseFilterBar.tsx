/**
 * @fileoverview Reusable Enterprise Collapsible Filter Bar with Active Chips & Saved Filter Presets
 * @module components/common/EnterpriseFilterBar
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  Badge,
  Button,
  Input,
  cn,
  toast,
} from '@elovira/ui';
import { FilterPresetMenu } from './FilterPresetMenu';
import { useDeleteViewMutation, useSaveViewMutation, useSavedViewsQuery } from '@/hooks/useSavedViews';
import {
  clearModuleRuntimeFilters,
  readModuleRuntimeState,
  writeModuleRuntimeState,
} from '@/lib/preferences-views-cache';
import { useAuthStore } from '@/store/auth';
import { useLayoutStore } from '@/store/layout';

export interface ActiveFilterChip {
  key: string;
  label: string;
  valueLabel: string;
  onRemove: () => void;
}

export interface EnterpriseFilterPreset {
  id: string;
  name: string;
  values: Record<string, unknown>;
}

export interface EnterpriseFilterBarProps {
  /** Module identifier for remembering filters & saving presets (e.g., `'clinic.patients'`). */
  moduleKey: string;
  /** Controlled search query value. */
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  /** Inline always-visible quick filters (date range, primary status select). */
  inlineFilters?: React.ReactNode;
  /** Collapsible secondary/advanced filters (hidden by default until toggled). */
  advancedFilters?: React.ReactNode;
  /** Right-aligned primary/secondary actions (e.g., New Patient, Export). */
  actions?: React.ReactNode;
  /** Current serializable filter values for preset saving & `remember` persistence. */
  filterValues?: Record<string, unknown>;
  /** Callback restoring saved/remembered filter state into the parent page. */
  onRestoreFilterValues?: (values: Record<string, unknown>) => void;
  /** Built-in static presets displayed alongside user saved filter presets. */
  builtInPresets?: EnterpriseFilterPreset[];
  /** Explicit removable filter chips describing currently active conditions. */
  activeChips?: ActiveFilterChip[];
  /** Resets all inline & advanced filter values to defaults. */
  onClearAll?: () => void;
  className?: string;
}

export function EnterpriseFilterBar({
  moduleKey,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search records...',
  inlineFilters,
  advancedFilters,
  actions,
  filterValues,
  onRestoreFilterValues,
  builtInPresets = [],
  activeChips = [],
  onClearAll,
  className,
}: EnterpriseFilterBarProps) {
  const user = useAuthStore((s) => s.user);
  const filterBehavior = useLayoutStore((s) => s.defaultFilterBehavior);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [savingPresetName, setSavingPresetName] = useState('');
  const [showSaveRow, setShowSaveRow] = useState(false);
  const restoredOnceRef = React.useRef(false);

  const { data: savedFilterViews = [] } = useSavedViewsQuery(moduleKey, 'filter');
  const saveMutation = useSaveViewMutation(moduleKey);
  const deleteMutation = useDeleteViewMutation(moduleKey);

  // Restore last remembered workstation filters cleanly when preference is 'remember'
  useEffect(() => {
    if (restoredOnceRef.current) return;
    restoredOnceRef.current = true;
    if (filterBehavior === 'reset') {
      clearModuleRuntimeFilters(user?.tenantId, user?.id, moduleKey);
      return;
    }
    const runtime = readModuleRuntimeState(user?.tenantId, user?.id, moduleKey);
    if (runtime.filterValues && onRestoreFilterValues) {
      onRestoreFilterValues(runtime.filterValues);
    }
  }, [filterBehavior, moduleKey, onRestoreFilterValues, user?.id, user?.tenantId]);

  // Persist working filters continuously in local workstation cache when 'remember' is active
  useEffect(() => {
    if (!filterValues || filterBehavior === 'reset') return;
    writeModuleRuntimeState(user?.tenantId, user?.id, moduleKey, { filterValues });
  }, [filterBehavior, filterValues, moduleKey, user?.id, user?.tenantId]);

  const allPresets = useMemo(
    () => [
      ...builtInPresets.map((p) => ({ id: p.id, name: p.name, values: p.values, isBuiltIn: true })),
      ...savedFilterViews.map((v) => ({
        id: v.id,
        name: v.name,
        values: (v.state?.filterValues ?? {}) as Record<string, unknown>,
        isBuiltIn: false,
      })),
    ],
    [builtInPresets, savedFilterViews],
  );

  const activeCount = activeChips.length + (searchValue?.trim() ? 1 : 0);

  const handleSavePreset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!savingPresetName.trim()) return;
    try {
      await saveMutation.mutateAsync({
        moduleKey,
        kind: 'filter',
        scope: 'personal',
        name: savingPresetName.trim(),
        state: { filterValues: filterValues ?? {} },
      });
      toast.success(`Filter preset "${savingPresetName.trim()}" saved`);
      setSavingPresetName('');
      setShowSaveRow(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save filter preset');
    }
  };

  const handleClearAll = () => {
    clearModuleRuntimeFilters(user?.tenantId, user?.id, moduleKey);
    onClearAll?.();
  };

  return (
    <div
      data-slot="enterprise-filter-bar"
      className={cn(
        'rounded-sm border border-border bg-card px-[var(--density-toolbar-px,0.75rem)] py-[var(--density-toolbar-py,0.5rem)] space-y-2',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[220px]">
          {onSearchChange && (
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                value={searchValue ?? ''}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                className="pl-8 pr-7"
              />
              {searchValue ? (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => onSearchChange('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>
          )}

          {inlineFilters}

          {advancedFilters && (
            <Button
              type="button"
              variant={advancedOpen ? 'secondary' : 'outline'}
              size="sm"
              onClick={() => setAdvancedOpen((prev) => !prev)}
              aria-expanded={advancedOpen}
              className="gap-1.5"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters</span>
              {activeCount > 0 && (
                <Badge variant="default" className="h-4 min-w-4 px-1 text-[10px]">
                  {activeCount}
                </Badge>
              )}
            </Button>
          )}

          {onRestoreFilterValues && (
            <FilterPresetMenu
              presets={allPresets}
              onApplyPreset={onRestoreFilterValues}
              onDeletePreset={(id) => void deleteMutation.mutateAsync(id)}
              onRequestSave={filterValues ? () => setShowSaveRow(true) : undefined}
            />
          )}
        </div>

        {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
      </div>

      {showSaveRow && (
        <form onSubmit={(e) => void handleSavePreset(e)} className="flex flex-wrap items-center gap-2 pt-1 border-t border-border/60">
          <Input
            value={savingPresetName}
            onChange={(e) => setSavingPresetName(e.target.value)}
            placeholder="Preset name (e.g. Unpaid Lab Orders)..."
            className="max-w-xs"
            maxLength={120}
          />
          <Button type="submit" size="sm" disabled={saveMutation.isPending} className="gap-1">
            <Check className="h-3.5 w-3.5" /> Save Preset
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => setShowSaveRow(false)}>
            Cancel
          </Button>
        </form>
      )}

      {advancedOpen && advancedFilters && (
        <div
          data-slot="enterprise-advanced-filters"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[var(--density-form-gap,0.75rem)] border-t border-border/60 pt-2.5"
        >
          {advancedFilters}
        </div>
      )}

      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-border/50 pt-1.5">
          {activeChips.map((chip) => (
            <Badge key={chip.key} variant="secondary" className="gap-1 pr-1 font-normal">
              <span className="text-muted-foreground">{chip.label}:</span>
              <span className="font-medium text-foreground">{chip.valueLabel}</span>
              <button
                type="button"
                aria-label={`Remove filter ${chip.label}`}
                onClick={chip.onRemove}
                className="ml-0.5 rounded-full p-0.5 hover:bg-muted-foreground/20"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
          {onClearAll && (
            <Button type="button" variant="ghost" size="xs" onClick={handleClearAll} className="gap-1 text-muted-foreground">
              <RotateCcw className="h-3 w-3" /> Clear all
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
