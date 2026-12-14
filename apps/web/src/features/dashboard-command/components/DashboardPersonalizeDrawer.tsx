/**
 * @fileoverview Slide-Over Drawer for Widget Visibility, Ordering & Column Sizing Preferences
 * @module features/dashboard-command/components/DashboardPersonalizeDrawer
 */

import type { DashboardWidgetPreference, DashboardWidgetSize } from '@elovira/contracts';
import {
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  Switch,
} from '@elovira/ui';
import { ArrowDown, ArrowUp, RotateCcw, Save } from 'lucide-react';
import { WIDGET_META_MAP } from '../constants/dashboard-catalog';

export interface DashboardPersonalizeDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  layout: readonly DashboardWidgetPreference[];
  onChangeLayout: (next: DashboardWidgetPreference[]) => void;
  onSave: () => void;
  onReset: () => void;
  isSaving: boolean;
}

const SIZE_LABELS: Readonly<Record<DashboardWidgetSize, string>> = {
  sm: '1/3 Width',
  md: '1/2 Width',
  lg: '2/3 Width',
  full: 'Full Width',
};

export function DashboardPersonalizeDrawer({
  open,
  onOpenChange,
  layout,
  onChangeLayout,
  onSave,
  onReset,
  isSaving,
}: DashboardPersonalizeDrawerProps) {
  const moveWidget = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= layout.length) return;
    const next = [...layout];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChangeLayout(next.map((item, idx) => ({ ...item, order: idx })));
  };

  const toggleVisible = (widgetId: string, visible: boolean) => {
    onChangeLayout(
      layout.map((item) => (item.widgetId === widgetId ? { ...item, visible } : item)),
    );
  };

  const changeSize = (widgetId: string, size: DashboardWidgetSize) => {
    onChangeLayout(
      layout.map((item) => (item.widgetId === widgetId ? { ...item, size } : item)),
    );
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md flex flex-col">
        <SheetHeader>
          <SheetTitle>Customize Command Center</SheetTitle>
          <SheetDescription>
            Show, hide, resize, or reorder authorized widgets. Permissions cannot be bypassed by layout changes.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-2.5 overflow-y-auto py-4 pr-1">
          {layout.map((item, index) => {
            const meta = WIDGET_META_MAP.get(item.widgetId);
            if (!meta) return null;
            return (
              <div
                key={item.widgetId}
                className="flex flex-col gap-2 rounded-sm border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {meta.title}
                    </p>
                    <p className="text-[11px] text-slate-500">{meta.description}</p>
                  </div>
                  <Switch
                    checked={item.visible}
                    aria-label={`Toggle ${meta.title}`}
                    onCheckedChange={(checked) => toggleVisible(item.widgetId, checked)}
                  />
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <Select
                    value={item.size}
                    onValueChange={(v) => changeSize(item.widgetId, v as DashboardWidgetSize)}
                  >
                    <SelectTrigger className="h-7 w-28 text-[11px]" aria-label={`Width for ${meta.title}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(SIZE_LABELS) as DashboardWidgetSize[]).map((sz) => (
                        <SelectItem key={sz} value={sz} className="text-xs">
                          {SIZE_LABELS[sz]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      aria-label={`Move ${meta.title} up`}
                      disabled={index === 0}
                      onClick={() => moveWidget(index, -1)}
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      aria-label={`Move ${meta.title} down`}
                      disabled={index === layout.length - 1}
                      onClick={() => moveWidget(index, 1)}
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <SheetFooter className="border-t border-slate-200 pt-3 dark:border-slate-800 sm:justify-between">
          <Button type="button" variant="outline" size="sm" onClick={onReset} disabled={isSaving}>
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
            Reset Defaults
          </Button>
          <Button type="button" size="sm" onClick={onSave} disabled={isSaving}>
            <Save className="mr-1.5 h-3.5 w-3.5" />
            {isSaving ? 'Saving...' : 'Save Preferences'}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
