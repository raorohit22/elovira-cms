/**
 * @file tooltipItems.ts
 * @description Builds items for the shared chart floating tooltip.
 *
 * @module components/charts/tooltipItems
 */

import { formatValue } from './format';
import { seriesLabel, type ResolvedTooltipColumn } from './seriesData';
import type { AxisChartSeriesConfig, ChartTooltipItem } from './types';

export interface TooltipItemsArgs {
  row: Record<string, unknown>;
  series: AxisChartSeriesConfig[];
  hiddenSeries: string[];
  colors: Record<string, string>;
  formatSeries: (series: AxisChartSeriesConfig, value: number) => string;
  shares?: Map<string, (number | null)[]>;
  index: number;
  tooltipColumns?: ResolvedTooltipColumn[];
}

export function buildTooltipItems(args: TooltipItemsArgs): ChartTooltipItem[] {
  return [...seriesItems(args), ...contextItems(args)];
}

function seriesItems(args: TooltipItemsArgs): ChartTooltipItem[] {
  return (
    args.series
      .filter((series) => !args.hiddenSeries.includes(series.name))
      .map((series) => {
        const value = Number(args.row[series.name]);
        return {
          name: series.name,
          label: seriesLabel(series),
          color: args.colors[series.name],
          value,
          formattedValue: args.formatSeries(series, value),
          percent: args.shares?.get(series.name)?.[args.index] ?? undefined,
          kind: 'series' as const,
        };
      })
      .filter((item) => !Number.isNaN(item.value as number))
      .sort((a, b) => (b.value as number) - (a.value as number))
  );
}

function contextItems(args: TooltipItemsArgs): ChartTooltipItem[] {
  return (args.tooltipColumns ?? [])
    .map((column) => ({ column, value: args.row[column.name] }))
    .filter(
      ({ value }) => value !== null && value !== undefined && value !== '',
    )
    .map(({ column, value }) => ({
      name: column.name,
      label: column.label,
      value: typeof value === 'number' ? value : String(value),
      formattedValue: formatColumnValue(column, value),
      kind: 'context' as const,
    }));
}

function formatColumnValue(column: ResolvedTooltipColumn, value: unknown): string {
  if (column.format) return column.format(value as string | number);
  return typeof value === 'number' ? formatValue(value) : String(value ?? '');
}
