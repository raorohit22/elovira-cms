/**
 * @file useAxisChartTooltip.ts
 * @description Coordinate-to-index conversion and tooltip state management for Cartesian charts.
 *
 * @module components/charts/core/useAxisChartTooltip
 */

import { useState, useCallback, useRef } from 'react';
import type { ECharts } from 'echarts/core';
import type { ChartTooltipItem } from '../types';

export interface TooltipState {
  open: boolean;
  x: number;
  y: number;
  label?: string;
  items: ChartTooltipItem[];
  rows: Record<string, unknown>[];
}

export interface UseAxisChartTooltipArgs {
  chart: ECharts | undefined;
  horizontal: boolean;
  xAxisType: 'category' | 'time' | 'value';
  xAxisKey: string;
  rows: Record<string, unknown>[];
}

export function useAxisChartTooltip() {
  const [tooltip, setTooltip] = useState<TooltipState>({
    open: false,
    x: 0,
    y: 0,
    label: undefined,
    items: [],
    rows: [],
  });

  const closeTooltip = useCallback(() => {
    setTooltip((prev) => (prev.open ? { ...prev, open: false } : prev));
  }, []);

  const tooltipRef = useRef(tooltip);
  tooltipRef.current = tooltip;

  return { tooltip, setTooltip, closeTooltip, tooltipRef };
}

export function findHoveredIndex({
  chart,
  horizontal,
  xAxisType,
  xAxisKey,
  rows,
  offsetX,
  offsetY,
}: UseAxisChartTooltipArgs & { offsetX: number; offsetY: number }): number | null {
  if (!chart || !chart.containPixel({ gridIndex: 0 }, [offsetX, offsetY])) {
    return null;
  }

  const finder = horizontal ? { yAxisIndex: 0 } : { xAxisIndex: 0 };
  const value = chart.convertFromPixel(
    finder,
    horizontal ? offsetY : offsetX,
  ) as unknown as number;

  if (value === null || value === undefined || Number.isNaN(value)) {
    return null;
  }

  if (xAxisType === 'category') {
    const index = Math.round(value);
    return index >= 0 && index < rows.length ? index : null;
  }

  // Time or numeric scale
  let best: number | null = null;
  let bestDistance = Infinity;

  rows.forEach((row, index) => {
    const at =
      xAxisType === 'value'
        ? Number(row[xAxisKey])
        : new Date(row[xAxisKey] as string | number | Date).getTime();

    if (Number.isNaN(at)) return;
    const distance = Math.abs(at - value);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = index;
    }
  });

  return best;
}
