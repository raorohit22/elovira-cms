/**
 * @fileoverview Sortable Grid Canvas & State Fallbacks for Unified Dashboard Command Center
 * @module features/dashboard-command/components/DashboardGridCanvas
 */

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import type {
  DashboardViewId,
  DashboardWidgetPreference,
  UnifiedDashboardTelemetry,
} from '@elovira/contracts';
import { Alert, AlertDescription, AlertTitle, Button } from '@elovira/ui';
import { ShieldAlert } from 'lucide-react';
import { nextWidgetSize } from '../constants/dashboard-catalog';
import { SortableDashboardWidgetCard } from './SortableDashboardWidgetCard';
import { WidgetRenderer } from './WidgetRenderer';

export interface DashboardGridCanvasProps {
  isLoading: boolean;
  isError: boolean;
  telemetry?: UnifiedDashboardTelemetry;
  displayedWidgets: readonly DashboardWidgetPreference[];
  fullLayout: readonly DashboardWidgetPreference[];
  activeView: DashboardViewId;
  activeViewLabel: string;
  isCustomizing: boolean;
  onRetry: () => void;
  onOpenDrawer: () => void;
  onResetLayout: () => void;
  onUpdateLayout: (next: DashboardWidgetPreference[]) => void;
}

function DashboardLoadingSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-14 animate-pulse rounded-sm bg-slate-200/70 dark:bg-slate-800/70" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="h-28 animate-pulse rounded-sm bg-slate-200/70 dark:bg-slate-800/70"
          />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-sm bg-slate-200/70 dark:bg-slate-800/70" />
    </div>
  );
}

export function DashboardGridCanvas({
  isLoading,
  isError,
  telemetry,
  displayedWidgets,
  fullLayout,
  activeView,
  activeViewLabel,
  isCustomizing,
  onRetry,
  onOpenDrawer,
  onResetLayout,
  onUpdateLayout,
}: DashboardGridCanvasProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const list = [...fullLayout];
    const oldIndex = list.findIndex((i) => i.widgetId === String(active.id));
    const newIndex = list.findIndex((i) => i.widgetId === String(over.id));
    if (oldIndex < 0 || newIndex < 0) return;
    onUpdateLayout(arrayMove(list, oldIndex, newIndex).map((item, idx) => ({ ...item, order: idx })));
  };

  if (isError) {
    return (
      <Alert variant="destructive">
        <ShieldAlert className="h-4 w-4" />
        <AlertTitle>Unable to load telemetry</AlertTitle>
        <AlertDescription className="flex items-center justify-between gap-2">
          <span>The dashboard API failed to respond. Please retry or check server connectivity.</span>
          <Button type="button" size="sm" variant="outline" onClick={onRetry}>
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (isLoading || !telemetry) {
    return <DashboardLoadingSkeleton />;
  }

  if (displayedWidgets.length === 0) {
    return (
      <div className="rounded-sm border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
          No visible widgets in the &ldquo;{activeViewLabel}&rdquo; view.
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Open &ldquo;Customize Dashboard&rdquo; to enable widgets or reset your personalized layout.
        </p>
        <div className="mt-4 flex items-center justify-center gap-2">
          <Button type="button" size="sm" variant="outline" onClick={onOpenDrawer}>
            Manage Widgets
          </Button>
          <Button type="button" size="sm" onClick={onResetLayout}>
            Reset Default Layout
          </Button>
        </div>
      </div>
    );
  }

  const compactMode =
    activeView === 'overview' && (telemetry.authorizedSections.includes('executive') ?? false);

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={displayedWidgets.map((w) => w.widgetId)} strategy={rectSortingStrategy}>
        <div className="grid grid-cols-12 gap-5">
          {displayedWidgets.map((pref) => (
            <SortableDashboardWidgetCard
              key={pref.widgetId}
              preference={pref}
              isCustomizing={isCustomizing}
              onCycleSize={(id) =>
                onUpdateLayout(
                  fullLayout.map((item) =>
                    item.widgetId === id ? { ...item, size: nextWidgetSize(item.size) } : item,
                  ),
                )
              }
              onHideWidget={(id) =>
                onUpdateLayout(
                  fullLayout.map((item) =>
                    item.widgetId === id ? { ...item, visible: false } : item,
                  ),
                )
              }
            >
              <WidgetRenderer widgetId={pref.widgetId} telemetry={telemetry} compactMode={compactMode} />
            </SortableDashboardWidgetCard>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
