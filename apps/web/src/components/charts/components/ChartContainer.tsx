/**
 * @file ChartContainer.tsx
 * @description Standardized chrome container providing headers, axis titles, states, and legends.
 *
 * @module components/charts/components/ChartContainer
 */

import React from 'react';
import { cn } from '../../../lib/utils';
import type { ChartContainerProps } from '../types';

export const ChartContainer: React.FC<ChartContainerProps> = ({
  title,
  subtitle,
  yAxisTitle,
  y2AxisTitle,
  axisTitlePlacement = 'top',
  loading,
  error,
  empty,
  centered,
  dir,
  className,
  style,
  actions,
  titleSuffix,
  renderLoading,
  renderError,
  renderEmpty,
  legend,
  children,
}) => {
  const state = error ? 'error' : loading ? 'loading' : empty ? 'empty' : 'ready';
  const showAxisTitle = state === 'ready' && Boolean(yAxisTitle || y2AxisTitle);
  const topAxisTitle = showAxisTitle && axisTitlePlacement !== 'bottom';
  const bottomAxisTitle = showAxisTitle && axisTitlePlacement === 'bottom';

  return (
    <div
      data-slot="chart-container"
      data-state={state}
      dir={dir}
      className={cn('flex h-full w-full min-w-0 flex-col gap-2', className)}
      style={style}
    >
      {/* Chart Header */}
      {(title || subtitle || actions) && (
        <div data-slot="chart-header" className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {title && (
              <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-800 dark:text-slate-100">
                <span className="min-w-0 truncate">{title}</span>
                {titleSuffix && (
                  <span className="flex h-[1lh] shrink-0 items-center">{titleSuffix}</span>
                )}
              </div>
            )}
            {subtitle && (
              <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                {subtitle}
              </div>
            )}
          </div>
          {actions && (
            <div className="flex h-[1lh] shrink-0 items-center text-xs">{actions}</div>
          )}
        </div>
      )}

      {/* Top Value-Axis Titles */}
      {topAxisTitle && (
        <div className="flex items-baseline justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span className="truncate">{yAxisTitle}</span>
          {y2AxisTitle && <span className="truncate">{y2AxisTitle}</span>}
        </div>
      )}

      {/* Main Plot Area & States */}
      <div
        className={cn('flex min-h-0 flex-1 flex-col gap-1.5', centered && 'justify-center')}
      >
        <div
          data-slot="chart-plot"
          className={cn('relative min-h-0', !centered && 'flex-1', !legend && !bottomAxisTitle && 'pb-3')}
        >
          {/* Plot element stays mounted */}
          <div className={cn('h-full w-full', state !== 'ready' && 'invisible')}>
            {children}
          </div>

          {/* Loading State */}
          {state === 'loading' && (
            <div
              data-slot="chart-loading"
              className="absolute inset-0 flex items-center justify-center"
            >
              <span className="sr-only" role="status">
                Loading chart
              </span>
              {renderLoading ? (
                renderLoading()
              ) : (
                <div className="h-full w-full animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
              )}
            </div>
          )}

          {/* Error State */}
          {state === 'error' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-center p-4">
              {renderError ? (
                renderError(error)
              ) : (
                <>
                  <span className="text-sm font-medium text-rose-600 dark:text-rose-400">
                    Could not render this chart
                  </span>
                  {error && (
                    <span className="max-w-sm text-xs text-slate-500 dark:text-slate-400">
                      {error}
                    </span>
                  )}
                </>
              )}
            </div>
          )}

          {/* Empty State */}
          {state === 'empty' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-center p-4">
              {renderEmpty ? (
                renderEmpty()
              ) : (
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  No data to show
                </span>
              )}
            </div>
          )}
        </div>

        {/* Bottom Value-Axis Titles */}
        {bottomAxisTitle && (
          <div className="-mt-1 flex items-baseline justify-end gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="truncate">{yAxisTitle}</span>
            {y2AxisTitle && <span className="truncate">{y2AxisTitle}</span>}
          </div>
        )}

        {/* Legend */}
        {legend && <div data-slot="chart-legend-slot">{legend}</div>}
      </div>
    </div>
  );
};

export default ChartContainer;
