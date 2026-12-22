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
import { Alert, AlertDescription, AlertTitle, Button, EmptyState, Skeleton } from '@elovira/ui';
import { LayoutGrid, ShieldAlert } from 'lucide-react';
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
      <Skeleton className="h-14 w-full rounded-sm" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <Skeleton key={n} className="h-28 w-full rounded-sm" />
        ))}
      </div>
      <Skeleton className="h-64 w-full rounded-sm" />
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
      <EmptyState
        className="rounded-sm border border-dashed border-border bg-card"
        icon={<LayoutGrid className="size-5" />}
        title={`No visible widgets in the "${activeViewLabel}" view.`}
        description='Open "Customize Dashboard" to enable widgets or reset your personalized layout.'
        action={
          <div className="flex items-center justify-center gap-2">
            <Button type="button" size="sm" variant="outline" onClick={onOpenDrawer}>
              Manage Widgets
            </Button>
            <Button type="button" size="sm" onClick={onResetLayout}>
              Reset Default Layout
            </Button>
          </div>
        }
      />
    );
  }

  const compactMode =
    typeof document !== 'undefined'
      ? document.documentElement.dataset.dashboardDensity !== 'standard'
      : activeView === 'overview' && (telemetry.authorizedSections.includes('executive') ?? false);

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={displayedWidgets.map((w) => w.widgetId)} strategy={rectSortingStrategy}>
        <div className="grid grid-cols-12 gap-[var(--density-section-gap,0.75rem)]">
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
