/**
 * @fileoverview Permission-Gated Secondary In-Dashboard Navigation Tabs
 * @module features/dashboard-command/components/DashboardViewTabs
 */

import type { DashboardViewId } from '@elovira/contracts';
import { Button, cn } from '@elovira/ui';
import { AnimatedIcon } from '@elovira/ui/icons';
import { resolveDashboardViewAnimatedIconKey } from '@/config/animated-icon-map';
import type { DashboardViewDefinition } from '../constants/dashboard-catalog';

export interface DashboardViewTabsProps {
  views: readonly DashboardViewDefinition[];
  activeView: DashboardViewId;
  onSelectView: (viewId: DashboardViewId) => void;
}

export function DashboardViewTabs({
  views,
  activeView,
  onSelectView,
}: DashboardViewTabsProps) {
  if (views.length === 0) return null;

  return (
    <div
      role="tablist"
      aria-label="Unified dashboard views"
      className="flex items-center gap-1.5 overflow-x-auto rounded-sm border border-slate-200 bg-slate-50/80 p-1 dark:border-slate-800 dark:bg-slate-900/60"
    >
      {views.map((view) => {
        const selected = view.id === activeView;
        return (
          <Button
            key={view.id}
            type="button"
            variant="ghost"
            size="xs"
            role="tab"
            aria-selected={selected}
            title={view.description}
            onClick={() => onSelectView(view.id)}
            className={cn(
              'inline-flex h-auto shrink-0 items-center gap-1.5 rounded-xs px-3 py-1.5 text-xs font-medium',
              selected
                ? 'bg-white text-primary shadow-xs hover:bg-white hover:text-primary dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 hover:bg-white/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100',
            )}
          >
            <AnimatedIcon
              name={resolveDashboardViewAnimatedIconKey(view.id)}
              size={18}
              active={selected}
            />
            <span>{view.label}</span>
          </Button>
        );
      })}
    </div>
  );
}
