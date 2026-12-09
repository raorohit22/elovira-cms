/**
 * @file scatterSeries.ts
 * @description Scatter point grouping, magnitude-to-diameter scaling, and series building.
 *
 * @module components/charts/scatterSeries
 */

import { toNumber, devWarn } from './axisChartCommon';
import { formatLabel } from './format';
import { paletteColors, type ChartTokens } from './tokens';
import type {
  ChartPaletteName,
  ScatterChartConfig,
  ScatterPoint,
  ScatterSeries,
} from './types';

export const MIN_SYMBOL_SIZE = 10;
export const MAX_SYMBOL_SIZE = 35;
export const SYMBOL_OPACITY = 0.75;
export const AXIS_INSET = '6%';

const SCATTER_PALETTE: ChartPaletteName = 'categorical';
const BLANK_GROUP = '(Blank)';

function seriesName(config: ScatterChartConfig, row: Record<string, unknown>): string {
  if (!config.splitByColumn) return config.yColumn;
  const value = row[config.splitByColumn];
  return value === null || value === undefined || value === ''
    ? BLANK_GROUP
    : String(value);
}

function pointLabel(config: ScatterChartConfig, row: Record<string, unknown>): string | undefined {
  if (!config.labelColumn) return undefined;
  const value = row[config.labelColumn];
  return value === null || value === undefined ? undefined : String(value);
}

function magnitudeScale(sizes: number[]): (size: number) => number {
  let min = Infinity;
  let max = -Infinity;
  for (const size of sizes) {
    if (size < min) min = size;
    if (size > max) max = size;
  }

  if (min === max) {
    const middle = (MIN_SYMBOL_SIZE + MAX_SYMBOL_SIZE) / 2;
    return () => middle;
  }

  const span = MAX_SYMBOL_SIZE - MIN_SYMBOL_SIZE;
  return (size: number) => MIN_SYMBOL_SIZE + ((size - min) / (max - min)) * span;
}

function symbolSizeScale(sizes: number[], hasSizeColumn: boolean): (size: number | null) => number {
  if (!hasSizeColumn) return () => MIN_SYMBOL_SIZE;
  const scale = magnitudeScale(sizes);
  return (size: number | null) => (size === null ? MIN_SYMBOL_SIZE : scale(size));
}

export function buildScatterSeries(
  config: ScatterChartConfig,
  tokens: ChartTokens,
): ScatterSeries[] {
  const rows = (config.data ?? []) as Record<string, unknown>[];
  const names: string[] = [];
  const grouped = new Map<string, Omit<ScatterPoint, 'symbolSize'>[]>();
  const sizes: number[] = [];
  let dropped = 0;

  for (const row of rows) {
    const x = toNumber(row[config.xColumn]);
    const y = toNumber(row[config.yColumn]);
    if (x === null || y === null) {
      dropped++;
      continue;
    }

    const name = seriesName(config, row);
    let points = grouped.get(name);
    if (!points) {
      points = [];
      names.push(name);
      grouped.set(name, points);
    }

    const size = config.sizeColumn ? toNumber(row[config.sizeColumn]) : null;
    if (size !== null) sizes.push(size);

    points.push({ x, y, size, label: pointLabel(config, row), row });
  }

  if (dropped) {
    devWarn(
      `Dropped ${dropped} rows of scatter data: "${config.xColumn}" and "${config.yColumn}" did not both read as numbers.`,
    );
  }

  const scale = symbolSizeScale(sizes, Boolean(config.sizeColumn));
  const colors = paletteColors(
    config.palette,
    tokens,
    names.length,
    SCATTER_PALETTE,
  );

  return names.map((name, index) => ({
    name,
    label: config.splitByColumn ? name : formatLabel(name),
    color: colors[index],
    points: grouped.get(name)!.map((point) => ({
      ...point,
      symbolSize: scale(point.size),
    })),
  }));
}
