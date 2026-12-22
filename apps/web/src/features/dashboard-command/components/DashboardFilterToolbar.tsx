/**
 * @fileoverview Global Dashboard Filter, Branch/Department Scope & Personalization Toolbar
 * @module features/dashboard-command/components/DashboardFilterToolbar
 */

import type { DashboardDatePreset, DashboardFilterState } from '@elovira/contracts';
import {
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@elovira/ui';
import {
  Building2,
  CalendarRange,
  Layers,
  RefreshCw,
  RotateCcw,
  Save,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  DashboardBranchOption,
  DashboardDepartmentOption,
} from '@/lib/hooks/use-unified-dashboard';
import { resolveDatePresetRange } from '../constants/dashboard-catalog';

export interface DashboardFilterToolbarProps {
  filters: DashboardFilterState;
  onFiltersChange: (next: DashboardFilterState) => void;
  branches: readonly DashboardBranchOption[];
  departments: readonly DashboardDepartmentOption[];
  allowedBranches: readonly string[];
  isRefreshing: boolean;
  onRefresh: () => void;
  isCustomizing: boolean;
  onToggleCustomizing: () => void;
  onOpenDrawer: () => void;
  onSaveLayout: () => void;
  onResetLayout: () => void;
  isSavingLayout: boolean;
}

const DATE_PRESETS: ReadonlyArray<{ value: DashboardDatePreset; label: string }> = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: '90d', label: 'Last 90 Days' },
  { value: 'year', label: 'Last 12 Months' },
  { value: 'custom', label: 'Custom Range' },
];

export function DashboardFilterToolbar({
  filters,
  onFiltersChange,
  branches,
  departments,
  allowedBranches,
  isRefreshing,
  onRefresh,
  isCustomizing,
  onToggleCustomizing,
  onOpenDrawer,
  onSaveLayout,
  onResetLayout,
  isSavingLayout,
}: DashboardFilterToolbarProps) {
  const visibleBranches =
    allowedBranches.length === 0 || allowedBranches.includes('*')
      ? branches
      : branches.filter((b) => allowedBranches.includes(b.id));

  const handlePresetChange = (value: string) => {
    const preset = value as DashboardDatePreset;
    if (preset === 'custom') {
      onFiltersChange({ ...filters, preset: 'custom' });
      return;
    }
    const range = resolveDatePresetRange(preset);
    onFiltersChange({ ...filters, ...range });
  };

  return (
    <div className="flex flex-col gap-2 rounded-sm border border-slate-200 bg-white px-[var(--density-toolbar-px,0.75rem)] py-[var(--density-toolbar-py,0.5rem)] shadow-xs dark:border-slate-800 dark:bg-slate-900 xl:flex-row xl:items-center xl:justify-between">
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-1.5">
          <CalendarRange className="h-4 w-4 text-slate-400" />
          <Select value={filters.preset || '30d'} onValueChange={handlePresetChange}>
            <SelectTrigger className="h-8 w-[148px] text-xs" aria-label="Date range preset">
              <SelectValue placeholder="Date range" />
            </SelectTrigger>
            <SelectContent>
              {DATE_PRESETS.map((p) => (
                <SelectItem key={p.value} value={p.value} className="text-xs">
                  {p.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {filters.preset === 'custom' && (
          <div className="flex items-center gap-1.5">
            <Input
              type="date"
              aria-label="Start date"
              className="h-8 w-[136px] text-xs"
              value={filters.from || ''}
              onChange={(e) => onFiltersChange({ ...filters, from: e.target.value })}
            />
            <span className="text-xs text-slate-400">to</span>
            <Input
              type="date"
              aria-label="End date"
              className="h-8 w-[136px] text-xs"
              value={filters.to || ''}
              onChange={(e) => onFiltersChange({ ...filters, to: e.target.value })}
            />
          </div>
        )}

        {visibleBranches.length > 0 && (
          <div className="flex items-center gap-1.5">
            <Building2 className="h-4 w-4 text-slate-400" />
            <Select
              value={filters.branchId || 'all'}
              onValueChange={(branchId) => onFiltersChange({ ...filters, branchId })}
            >
              <SelectTrigger className="h-8 w-[168px] text-xs" aria-label="Filter by clinic branch">
                <SelectValue placeholder="All Clinic Branches" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="text-xs">
                  All Authorized Branches
                </SelectItem>
                {visibleBranches.map((b) => (
                  <SelectItem key={b.id} value={b.id} className="text-xs">
                    {b.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {departments.length > 0 && (
          <div className="flex items-center gap-1.5">
            <Layers className="h-4 w-4 text-slate-400" />
            <Select
              value={filters.departmentId || 'all'}
              onValueChange={(departmentId) => onFiltersChange({ ...filters, departmentId })}
            >
              <SelectTrigger className="h-8 w-[168px] text-xs" aria-label="Filter by department">
                <SelectValue placeholder="All Departments" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="text-xs">
                  All Departments
                </SelectItem>
                {departments.map((d) => (
                  <SelectItem key={d.id} value={d.id} className="text-xs">
                    {d.department_name || d.name || d.id}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 text-xs"
          onClick={onRefresh}
          disabled={isRefreshing}
        >
          <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>

        {isCustomizing ? (
          <>
            <Button type="button" variant="outline" size="sm" className="h-8 text-xs" onClick={onOpenDrawer}>
              <SlidersHorizontal className="mr-1.5 h-3.5 w-3.5" />
              Manage Widgets
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 text-xs"
              onClick={onResetLayout}
              disabled={isSavingLayout}
            >
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              Reset Default
            </Button>
            <Button
              type="button"
              size="sm"
              className="h-8 text-xs"
              onClick={onSaveLayout}
              disabled={isSavingLayout}
            >
              <Save className="mr-1.5 h-3.5 w-3.5" />
              {isSavingLayout ? 'Saving...' : 'Save Layout'}
            </Button>
          </>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 text-xs"
            onClick={onToggleCustomizing}
          >
            <SlidersHorizontal className="mr-1.5 h-3.5 w-3.5" />
            Customize Dashboard
          </Button>
        )}
      </div>
    </div>
  );
}
