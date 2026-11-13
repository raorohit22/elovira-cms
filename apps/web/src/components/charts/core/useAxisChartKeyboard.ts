/**
 * @file useAxisChartKeyboard.ts
 * @description Accessible keyboard navigation across axis chart categories and series.
 *
 * @module components/charts/core/useAxisChartKeyboard
 */

import { useCallback, useState } from 'react';
import { usePlotKeyboard } from './usePlotKeyboard';
import { markName, plotReading } from '../utils';
import type { AxisChartSeriesConfig, ChartTooltipItem } from '../types';

export function useAxisChartKeyboard(options: {
  rows: Record<string, unknown>[];
  xAxisKey: string;
  visibleSeries: AxisChartSeriesConfig[];
  showIndex: (idx: number) => void;
  select: (name: string | undefined, row: Record<string, unknown> | undefined) => void;
  closeTooltip: () => void;
  getTooltipState: () => { label?: string; items: ChartTooltipItem[] };
}) {
  const {
    rows,
    xAxisKey,
    visibleSeries,
    showIndex,
    select,
    closeTooltip,
    getTooltipState,
  } = options;

  const [cursorSeries, setCursorSeries] = useState(0);
  const [reading, setReading] = useState('');

  const readCursor = useCallback(
    (idx: number) => {
      showIndex(idx);
      const s = visibleSeries[cursorSeries];
      const state = getTooltipState();
      const item = state.items.find((entry) => entry.name === s?.name);
      setReading(
        plotReading(
          state.label,
          item
            ? [{ label: item.label, value: item.formattedValue }]
            : state.items.map((entry) => ({
                label: entry.label,
                value: entry.formattedValue,
              })),
        ),
      );
    },
    [cursorSeries, getTooltipState, showIndex, visibleSeries],
  );

  const keyboard = usePlotKeyboard({
    marks: rows,
    key: (row) => markName(row[xAxisKey]),
    move: (idx) => {
      setCursorSeries((prev) =>
        Math.min(prev, Math.max(0, visibleSeries.length - 1)),
      );
      readCursor(idx);
    },
    activate: (idx) => {
      select(visibleSeries[cursorSeries]?.name, rows[idx]);
    },
    clear: () => {
      closeTooltip();
      setReading('');
    },
  });

  return {
    reading,
    plotAttrs: keyboard.attrs,
  };
}
