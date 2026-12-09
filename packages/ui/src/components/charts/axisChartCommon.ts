/**
 * @file axisChartCommon.ts
 * @description Central Cartesian chart option resolution and axis generation.
 *
 * Re-exports constants, grid, scale, category fit, and X-axis modules.
 *
 * @module components/charts/axisChartCommon
 */

import { paletteColors, type ChartTokens } from './tokens';
import type {
  AxisChartBaseConfig,
  AxisChartConfig,
  AxisChartSeriesConfig,
  ChartMark,
  ChartPalette,
  ChartPaletteName,
} from './types';
import { devWarn, toNumber } from './axisChartConstants';
import { toDate } from './format';
import type { ResolvedXAxis } from './axisChartXAxis';

// Re-export constants, scale, grid, category fit, and X-axis
export * from './axisChartConstants';
export * from './axisChartGrid';
export * from './axisChartScale';
export * from './axisChartCategoryFit';
export * from './axisChartXAxis';

export interface AxisChartOptionContext {
  tokens: ChartTokens;
  hiddenSeries?: string[];
  width?: number;
  format?: {
    x?: (value: unknown) => string;
    y?: (value: number) => string;
    y2?: (value: number) => string;
  };
}

const DEFAULT_PALETTE: ChartPaletteName = 'sequential';
const LINE_ORDER = [0, 3, 4, 7, 8, 1, 2, 5, 6, 9];
const MARKS: ChartMark[] = ['bar', 'line', 'area'];
const INK_WEIGHT: Record<ChartMark, number> = { line: 0, area: 1, bar: 2 };

function defaultPalette(config: AxisChartConfig, tokens: ChartTokens): ChartPalette {
  const lines = config.series.filter(
    (series) => resolveMark(series, config, true) === 'line',
  );
  const ramp = tokens.categorical;
  if (
    lines.length < 2 ||
    lines.length < config.series.length ||
    ramp.length !== LINE_ORDER.length
  ) {
    return DEFAULT_PALETTE;
  }
  return LINE_ORDER.map((i) => ramp[i]);
}

function colorSlots(config: AxisChartConfig, palette: ChartPalette): number[] {
  const identity = config.series.map((_, index) => index);
  if (palette !== 'sequential') return identity;

  const weights = config.series.map((series) =>
    INK_WEIGHT[resolveMark(series, config, true)],
  );
  const slots: number[] = [];
  identity
    .slice()
    .sort((a, b) => weights[a] - weights[b] || a - b)
    .forEach((seriesIndex, slot) => {
      slots[seriesIndex] = slot;
    });
  return slots;
}

export function resolveSeriesColors(
  config: AxisChartConfig,
  tokens: ChartTokens,
): Record<string, string> {
  const palette = config.palette ?? defaultPalette(config, tokens);
  const assigned = paletteColors(palette, tokens, config.series.length);
  const slots = colorSlots(config, palette);
  const colors: Record<string, string> = {};
  config.series.forEach((series, index) => {
    colors[series.name] = series.color || assigned[slots[index]];
  });
  return colors;
}

export function resolveMark(
  series: AxisChartSeriesConfig,
  config: AxisChartConfig,
  quiet = false,
): ChartMark {
  const asked = series.type ?? config.type;
  if (!MARKS.includes(asked)) {
    if (!quiet) {
      devWarn(
        `Series "${series.name}" asks for type "${asked}", which is not one of ${MARKS.join(', ')}. Drawing it as ${config.type}.`,
      );
    }
    return config.type;
  }
  if (config.horizontal && asked !== 'bar') {
    if (!quiet) {
      devWarn(
        `horizontal runs the value axis across the plot, which only bars are drawn against. Series "${series.name}" asked for ${asked} and is drawn as a bar.`,
      );
    }
    return 'bar';
  }
  return asked;
}

export function plotRows(
  config: AxisChartBaseConfig,
  type: ResolvedXAxis['type'],
  quiet = false,
): Record<string, unknown>[] {
  const rows = (config.data ?? []) as Record<string, unknown>[];
  if (type === 'category') return rows;

  const place =
    type === 'value'
      ? toNumber
      : (value: unknown) => toDate(value)?.getTime() ?? null;
  const placed: { row: Record<string, unknown>; x: number }[] = [];
  for (const row of rows) {
    const x = place(row[config.xAxis.key]);
    if (x !== null) placed.push({ row, x });
  }

  const dropped = rows.length - placed.length;
  if (dropped && !quiet) {
    const reads = type === 'value' ? 'quantity' : 'date';
    devWarn(
      `Dropped ${dropped} ${dropped === 1 ? 'row' : 'rows'}: xAxis.type "${type}" reads "${config.xAxis.key}" as a ${reads}.`,
    );
  }

  return placed.sort((a, b) => a.x - b.x).map((entry) => entry.row);
}
