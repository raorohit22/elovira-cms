/**
 * @file scatterHit.ts
 * @description Helper functions to resolve and format hit tests and tooltips for Scatter charts.
 *
 * @module components/charts/scatterHit
 */

import type { ChartTooltipItem, ScatterPoint, ScatterSeries } from './types';
import { formatLabel, formatValue } from './format';

export type ScatterHit = { series: ScatterSeries; point: ScatterPoint };

/** Resolves the point behind an echarts event by series name and data index */
export function findScatterHit(
  seriesList: ScatterSeries[],
  seriesName?: string,
  dataIndex?: number,
): ScatterHit | undefined {
  const entry = seriesList.find((s) => s.name === seriesName);
  const point = dataIndex !== undefined ? entry?.points[dataIndex] : undefined;
  return entry && point ? { series: entry, point } : undefined;
}

/** Formats tooltip items and label from a scatter point hit */
export function buildScatterTooltipItems(
  hit: ScatterHit,
  config: {
    xColumn: string;
    yColumn: string;
    sizeColumn?: string;
    splitByColumn?: string;
    format?: (v: number) => string;
    formatX?: (v: number) => string;
    formatY?: (v: number) => string;
  },
): { label?: string; items: ChartTooltipItem[] } {
  const { series: entry, point } = hit;
  const parts = [point.label, config.splitByColumn ? entry.label : undefined];
  const label = parts.filter(Boolean).join(' · ');

  const items: ChartTooltipItem[] = [
    {
      name: config.xColumn,
      label: formatLabel(config.xColumn),
      color: entry.color,
      value: point.x,
      formattedValue: config.formatX ? config.formatX(point.x) : formatValue(point.x),
      kind: 'series',
    },
    {
      name: config.yColumn,
      label: formatLabel(config.yColumn),
      color: entry.color,
      value: point.y,
      formattedValue: config.formatY ? config.formatY(point.y) : formatValue(point.y),
      kind: 'series',
    },
  ];

  if (config.sizeColumn && point.size !== null) {
    items.push({
      name: config.sizeColumn,
      label: formatLabel(config.sizeColumn),
      color: entry.color,
      value: point.size,
      formattedValue: config.format ? config.format(point.size) : formatValue(point.size),
      kind: 'series',
    });
  }

  return { label: label || undefined, items };
}
