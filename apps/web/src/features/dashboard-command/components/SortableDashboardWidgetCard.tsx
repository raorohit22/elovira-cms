/**
 * @fileoverview Draggable, Resizable Sortable Widget Container powered by @dnd-kit/sortable
 * @module features/dashboard-command/components/SortableDashboardWidgetCard
 */

import type { ReactNode } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { DashboardWidgetPreference } from '@elovira/contracts';
import { Badge, Button, cn } from '@elovira/ui';
import { EyeOff, GripVertical, Maximize2 } from 'lucide-react';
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
      className={cn(
        WIDGET_SPAN_CLASSES[preference.size] || 'col-span-12',
        isDragging && 'z-20 opacity-80 ring-2 ring-primary/40 rounded-sm',
        isCustomizing && 'rounded-sm border border-dashed border-primary/40 p-2 bg-primary/[0.02]',
      )}
    >
      {isCustomizing && (
        <div className="mb-2 flex items-center justify-between gap-2 rounded-xs bg-slate-100 px-2.5 py-1.5 text-xs dark:bg-slate-800/80">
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
      )}
      {children}
    </div>
  );
}
