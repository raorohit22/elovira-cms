/**
 * @fileoverview Draggable, Resizable Sortable Widget Container powered by @dnd-kit/sortable
 * @module features/dashboard-command/components/SortableDashboardWidgetCard
 */

import { useState, type ReactNode } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { DashboardWidgetPreference } from '@elovira/contracts';
import { Badge, Button, cn } from '@elovira/ui';
import { ChevronDown, ChevronRight, EyeOff, GripVertical, Maximize2 } from 'lucide-react';
import { WIDGET_META_MAP, WIDGET_SPAN_CLASSES } from '../constants/dashboard-catalog';

export interface SortableDashboardWidgetCardProps {
  preference: DashboardWidgetPreference;
  isCustomizing: boolean;
  onCycleSize: (widgetId: string) => void;
  onHideWidget: (widgetId: string) => void;
  children: ReactNode;
}

export function SortableDashboardWidgetCard({
  preference,
  isCustomizing,
  onCycleSize,
  onHideWidget,
  children,
}: SortableDashboardWidgetCardProps) {
  const [collapsed, setCollapsed] = useState(false);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: preference.widgetId,
    disabled: !isCustomizing,
  });

  const meta = WIDGET_META_MAP.get(preference.widgetId);
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-widget-collapsed={collapsed ? 'true' : 'false'}
      className={cn(
        'group/widget relative',
        WIDGET_SPAN_CLASSES[preference.size] || 'col-span-12',
        isDragging && 'z-20 opacity-80 ring-2 ring-primary/40 rounded-sm',
        isCustomizing && 'rounded-sm border border-dashed border-primary/40 p-2 bg-primary/[0.02]',
      )}
    >
      {isCustomizing ? (
        <div className="mb-1.5 flex items-center justify-between gap-2 rounded-xs bg-slate-100 px-2.5 py-1 text-xs dark:bg-slate-800/80">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              {...attributes}
              {...listeners}
              className="cursor-grab touch-none rounded p-0.5 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700"
              aria-label={`Drag ${meta?.title || preference.widgetId}`}
            >
              <GripVertical className="h-4 w-4" />
            </button>
            <span className="truncate font-semibold text-slate-700 dark:text-slate-200">
              {meta?.title || preference.widgetId}
            </span>
            <Badge variant="outline" className="text-[10px] uppercase">
              {preference.size}
            </Badge>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-[11px]"
              onClick={() => onCycleSize(preference.widgetId)}
              aria-label={`Resize ${meta?.title || preference.widgetId}`}
            >
              <Maximize2 className="mr-1 h-3 w-3" />
              Resize
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-[11px] text-rose-600 hover:text-rose-700"
              onClick={() => onHideWidget(preference.widgetId)}
              aria-label={`Hide ${meta?.title || preference.widgetId}`}
            >
              <EyeOff className="mr-1 h-3 w-3" />
              Hide
            </Button>
          </div>
        </div>
      ) : collapsed ? (
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="flex w-full items-center justify-between gap-2 rounded-sm border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <span className="flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5" />
            {meta?.title || preference.widgetId}
          </span>
          <span className="text-[11px] text-primary">Expand widget</span>
        </button>
      ) : (
        <button
          type="button"
          aria-label={`Collapse ${meta?.title || preference.widgetId}`}
          title="Collapse widget"
          onClick={() => setCollapsed(true)}
          className="absolute right-2 top-2 z-20 inline-flex h-5 w-5 items-center justify-center rounded-xs bg-background/80 text-muted-foreground opacity-0 transition-opacity hover:text-foreground group-hover/widget:opacity-100"
        >
          <ChevronDown className="h-3.5 w-3.5" />
        </button>
      )}
      {!collapsed && children}
    </div>
  );
}
