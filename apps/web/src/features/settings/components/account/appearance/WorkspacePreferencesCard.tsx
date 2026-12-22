/**
 * @fileoverview Centralized Workspace Data, Table, Filter & Dashboard Preferences Card
 * @module features/settings/components/account/appearance/WorkspacePreferencesCard
 */

import React from 'react';
import { Sliders } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@elovira/ui';
import {
  useLayoutStore,
  type DashboardDensity,
  type DefaultFilterBehavior,
  type DefaultPageSize,
  type PageWidthMode,
  type TableRowDensity,
  type ToolbarMode,
} from '@/store/layout';
import {
  DASHBOARD_DENSITY_OPTIONS,
  DEFAULT_FILTER_OPTIONS,
  DEFAULT_PAGE_SIZE_OPTIONS,
  PAGE_WIDTH_OPTIONS,
  TABLE_ROW_DENSITY_OPTIONS,
  TOOLBAR_MODE_OPTIONS,
} from '../../../constants/appearance-presets';

export const WorkspacePreferencesCard: React.FC = () => {
  const {
    tableRowDensity,
    defaultPageSize,
    pageWidthMode,
    defaultFilterBehavior,
    dashboardDensity,
    toolbarMode,
    setTableRowDensity,
    setDefaultPageSize,
    setPageWidthMode,
    setDefaultFilterBehavior,
    setDashboardDensity,
    setToolbarMode,
  } = useLayoutStore();

  return (
    <Card className="rounded-xs shadow-none border-border">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Sliders className="h-4 w-4 text-primary" />
          Data Tables, Workspace Width &amp; Dashboard Preferences
        </CardTitle>
        <CardDescription className="text-xs">
          Fine-tune default page size, row density, container width, filter memory, dashboard tightness, and toolbars.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div className="space-y-1">
          <Label htmlFor="pref-page-width" className="text-xs font-semibold">
            Page Width
          </Label>
          <Select value={pageWidthMode} onValueChange={(v) => setPageWidthMode(v as PageWidthMode)}>
            <SelectTrigger id="pref-page-width" className="w-full text-xs rounded-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAGE_WIDTH_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value} className="text-xs">
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <Label htmlFor="pref-table-rows" className="text-xs font-semibold">
            Table Rows
          </Label>
          <Select value={tableRowDensity} onValueChange={(v) => setTableRowDensity(v as TableRowDensity)}>
            <SelectTrigger id="pref-table-rows" className="w-full text-xs rounded-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TABLE_ROW_DENSITY_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value} className="text-xs">
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <Label htmlFor="pref-default-page-size" className="text-xs font-semibold">
            Default Page Size
          </Label>
          <Select
            value={String(defaultPageSize)}
            onValueChange={(v) => setDefaultPageSize(Number(v) as DefaultPageSize)}
          >
            <SelectTrigger id="pref-default-page-size" className="w-full text-xs rounded-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DEFAULT_PAGE_SIZE_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={String(o.value)} className="text-xs">
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <Label htmlFor="pref-default-filters" className="text-xs font-semibold">
            Default Filters
          </Label>
          <Select
            value={defaultFilterBehavior}
            onValueChange={(v) => setDefaultFilterBehavior(v as DefaultFilterBehavior)}
          >
            <SelectTrigger id="pref-default-filters" className="w-full text-xs rounded-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DEFAULT_FILTER_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value} className="text-xs">
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <Label htmlFor="pref-dashboard-density" className="text-xs font-semibold">
            Dashboard
          </Label>
          <Select value={dashboardDensity} onValueChange={(v) => setDashboardDensity(v as DashboardDensity)}>
            <SelectTrigger id="pref-dashboard-density" className="w-full text-xs rounded-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DASHBOARD_DENSITY_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value} className="text-xs">
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <Label htmlFor="pref-toolbar-mode" className="text-xs font-semibold">
            Toolbar
          </Label>
          <Select value={toolbarMode} onValueChange={(v) => setToolbarMode(v as ToolbarMode)}>
            <SelectTrigger id="pref-toolbar-mode" className="w-full text-xs rounded-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TOOLBAR_MODE_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value} className="text-xs">
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
};
