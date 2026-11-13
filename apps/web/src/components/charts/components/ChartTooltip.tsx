/**
 * @file ChartTooltip.tsx
 * @description Portal-rendered floating tooltip container for ECharts data visualization.
 *
 * @module components/charts/components/ChartTooltip
 */

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../../lib/utils';
import { formatPercent } from '../format';
import type { ChartTooltipProps } from '../types';

const OFFSET = 12;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export const ChartTooltip: React.FC<ChartTooltipProps> = ({
  open,
  x,
  y,
  label,
  items,
  dir,
  children,
}) => {
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ left: number; top: number }>({ left: 0, top: 0 });
  const [placed, setPlaced] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useLayoutEffect(() => {
    if (!open) {
      setPlaced(false);
      return;
    }

    const el = tooltipRef.current;
    if (!el) return;

    const { width, height } = el.getBoundingClientRect();
    const flipX = x + OFFSET + width > window.innerWidth;
    const flipY = y + OFFSET + height > window.innerHeight;

    const left = flipX ? x - OFFSET - width : x + OFFSET;
    const top = flipY ? y - OFFSET - height : y + OFFSET;

    setPosition({
      left: clamp(left, 4, window.innerWidth - width - 4),
      top: clamp(top, 4, window.innerHeight - height - 4),
    });
    setPlaced(true);
  }, [open, x, y, items]);

  if (!mounted || !open || !items || !items.length) return null;

  const seriesItems = items.filter((item) => item.kind === 'series');
  const contextItems = items.filter((item) => item.kind === 'context');

  const content = (
    <div
      ref={tooltipRef}
      data-slot="chart-tooltip"
      dir={dir}
      role="tooltip"
      className={cn(
        'pointer-events-none fixed z-50 max-w-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-2.5 shadow-xl backdrop-blur-xs transition-opacity duration-75',
        placed ? 'opacity-100' : 'opacity-0',
      )}
      style={{
        left: `${position.left}px`,
        top: `${position.top}px`,
      }}
    >
      {children || (
        <>
          {label && (
            <div className="mb-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              {label}
            </div>
          )}

          {/* Series Rows */}
          <div className="flex flex-col gap-1">
            {seriesItems.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between gap-4 text-xs"
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <span
                    className="size-2 shrink-0 rounded-xs"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate text-slate-600 dark:text-slate-300">
                    {item.label}
                  </span>
                </span>
                <span className="shrink-0 font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {item.formattedValue}
                  {item.percent !== undefined && (
                    <span className="ml-1 text-slate-400 dark:text-slate-500 font-normal">
                      ({formatPercent(item.percent)})
                    </span>
                  )}
                </span>
              </div>
            ))}
          </div>

          {/* Context Rows */}
          {contextItems.length > 0 && (
            <div className="mt-1.5 flex flex-col gap-1 border-t border-slate-100 dark:border-slate-800 pt-1.5">
              {contextItems.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400"
                >
                  <span className="truncate">{item.label}</span>
                  <span className="shrink-0 tabular-nums font-medium">
                    {item.formattedValue}
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );

  return createPortal(content, document.body);
};

export default ChartTooltip;
