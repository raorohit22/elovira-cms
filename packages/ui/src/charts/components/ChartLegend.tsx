/**
 * @file ChartLegend.tsx
 * @description Interactive single-row chart legend with auto-fitting and overflow popover.
 *
 * @module components/charts/components/ChartLegend
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '../../lib/utils';
import { legendFit, rankLegendItems } from '../legendOverflow';
import type { ChartLegendProps } from '../types';

export const ChartLegend: React.FC<ChartLegendProps> = ({
  items,
  onChange,
  onHighlight,
  className,
  dir,
}) => {
  const ranked = useMemo(() => rankLegendItems(items), [items]);
  const rowRef = useRef<HTMLDivElement>(null);
  const rulerRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(items.length);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const measure = useCallback(() => {
    const row = rowRef.current;
    const ruler = rulerRef.current;
    if (!row || !ruler) return;

    const widths = Array.from(ruler.children, (child) => child.getBoundingClientRect().width);
    const triggers = widths.splice(ranked.length);
    const gap = parseFloat(getComputedStyle(ruler).columnGap) || 4;

    const fitted = legendFit(
      widths,
      row.getBoundingClientRect().width,
      (hidden) => triggers[String(hidden).length - 1] ?? 0,
      gap,
    );
    setFit(fitted);
    if (fitted >= items.length) setDropdownOpen(false);
  }, [items.length, ranked.length]);

  useEffect(() => {
    const observer = new ResizeObserver(() => measure());
    if (rowRef.current) observer.observe(rowRef.current);
    if (rulerRef.current) observer.observe(rulerRef.current);
    measure();

    return () => observer.disconnect();
  }, [measure]);

  const shown = useMemo(
    () => (fit < items.length ? ranked.slice(0, fit) : items),
    [fit, items, ranked],
  );

  const overflowCount = items.length - shown.length;

  const filteredOptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ranked.filter((item) => !q || item.label.toLowerCase().includes(q));
  }, [ranked, searchQuery]);

  return (
    <div data-slot="chart-legend" dir={dir} className={cn('relative min-w-0 shrink-0', className)}>
      {/* Visible Row */}
      <div ref={rowRef} className="flex min-w-0 items-center justify-center gap-x-1.5 flex-wrap">
        {shown.map((item) => (
          <button
            key={item.name}
            type="button"
            aria-pressed={!item.hidden}
            aria-label={`${item.hidden ? 'Show' : 'Hide'} ${item.label}`}
            onClick={() => onChange?.(item.name)}
            onMouseEnter={() => onHighlight?.(item.name)}
            onMouseLeave={() => onHighlight?.(null)}
            onFocus={() => onHighlight?.(item.name)}
            onBlur={() => onHighlight?.(null)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer',
              item.hidden
                ? 'text-slate-400 dark:text-slate-500'
                : 'text-slate-600 dark:text-slate-300',
            )}
          >
            <span
              className={cn('size-2 shrink-0 rounded-full', item.hidden && 'opacity-30')}
              style={{ backgroundColor: item.color }}
            />
            <span className="truncate">{item.label}</span>
            {item.hint && <span className="tabular-nums text-slate-400">{item.hint}</span>}
          </button>
        ))}

        {/* Overflow Trigger */}
        {overflowCount > 0 && (
          <div className="relative inline-block">
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={dropdownOpen}
              aria-label={`Show ${overflowCount} more series`}
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <span className="tabular-nums">+{overflowCount} more</span>
            </button>

            {/* Dropdown Popover */}
            {dropdownOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
                <div className="absolute bottom-full mb-1.5 right-0 z-50 w-56 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 shadow-lg">
                  {items.length > 10 && (
                    <input
                      type="text"
                      placeholder="Search series..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="mb-2 w-full rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 px-2 py-1 text-xs outline-none"
                    />
                  )}
                  <div className="max-h-48 overflow-y-auto flex flex-col gap-0.5">
                    {filteredOptions.map((item) => (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => onChange?.(item.name)}
                        className="flex w-full items-center justify-between gap-2 rounded px-2 py-1 text-left text-xs hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <span className="flex items-center gap-2 truncate">
                          <span
                            className={cn(
                              'size-2 shrink-0 rounded-full',
                              item.hidden && 'opacity-30',
                            )}
                            style={{ backgroundColor: item.color }}
                          />
                          <span
                            className={cn(
                              'truncate',
                              item.hidden ? 'text-slate-400' : 'text-slate-700 dark:text-slate-200',
                            )}
                          >
                            {item.label}
                          </span>
                        </span>
                        {item.formattedValue && (
                          <span className="tabular-nums text-slate-400 text-2xs">
                            {item.formattedValue}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Hidden Ruler for Dimension Measuring */}
      <div
        aria-hidden="true"
        className="invisible absolute pointer-events-none h-0 w-0 overflow-hidden"
      >
        <div ref={rulerRef} className="flex w-max gap-x-1.5">
          {ranked.map((item) => (
            <div key={item.name} className="inline-flex items-center gap-1.5 px-2 py-1 text-xs">
              <span className="size-2 rounded-full" />
              <span>{item.label}</span>
              {item.hint && <span>{item.hint}</span>}
            </div>
          ))}
          {Array.from({ length: String(items.length).length }).map((_, i) => (
            <div key={`trigger-${i}`} className="px-2 py-1 text-xs">
              +{Number('8'.repeat(i + 1))} more
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ChartLegend;
