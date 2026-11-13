/**
 * @file heatmapMatrix.ts
 * @description Heatmap coordinate matrix, category grouping, and color scale math.
 *
 * @module components/charts/heatmapMatrix
 */

import { toNumber } from './axisChartCommon';
import { hexToOklch, interpolateRamp, oklchToHex } from './colorMath';
import { rampStops, type ChartTokens } from './tokens';
import type {
  ChartCategoryFormatter,
  ChartPaletteName,
  HeatmapCell,
  HeatmapChartConfig,
  HeatmapMatrix,
} from './types';

export const HEATMAP_RAMP_SAMPLES = 32;
export const CELL_BORDER_WIDTH = 2;
export const CELL_RADIUS = 2;
const HEATMAP_PALETTE: ChartPaletteName = 'sequential';
const BLANK_CATEGORY = '(Blank)';
const HOVER_LIGHTEN = 0.06;
const HOVER_MAX_LIGHTNESS = 0.97;

export type HeatmapScaleConfig = Pick<HeatmapChartConfig, 'palette' | 'min' | 'max'>;

export function hoverCellColor(color: string): string {
  try {
    const { l, c, h } = hexToOklch(color);
    return oklchToHex({
      l: Math.max(l, Math.min(l + HOVER_LIGHTEN, HOVER_MAX_LIGHTNESS)),
      c,
      h,
    });
  } catch {
    return color;
  }
}

function categoryLabel(value: unknown): string {
  return value === null || value === undefined || value === ''
    ? BLANK_CATEGORY
    : String(value);
}

function categoryAxis() {
  const labels: string[] = [];
  const values = new Map<string, unknown>();
  const indexes = new Map<string, number>();

  return {
    labels,
    values,
    register(value: unknown) {
      const label = categoryLabel(value);
      const existing = indexes.get(label);
      if (existing !== undefined) return existing;
      indexes.set(label, labels.length);
      values.set(label, value);
      return labels.push(label) - 1;
    },
  };
}

export function resolveScale(
  config: HeatmapScaleConfig,
  cells: { value: number }[],
): { min: number; max: number } {
  const values = cells.map((cell) => cell.value);
  const dataMin = values.length ? Math.min(...values) : 0;
  const dataMax = values.length ? Math.max(...values) : 0;

  if (config.palette === 'diverging') {
    const extent = Math.max(Math.abs(dataMin), Math.abs(dataMax));
    return {
      min: config.min ?? -extent,
      max: config.max ?? extent,
    };
  }

  return { min: config.min ?? Math.min(dataMin, 0), max: config.max ?? dataMax };
}

export function heatmapRampStops(
  config: HeatmapScaleConfig,
  tokens: ChartTokens,
): string[] {
  const stops = rampStops(config.palette, tokens, HEATMAP_PALETTE);
  return (config.palette ?? HEATMAP_PALETTE) === 'sequential'
    ? stops.slice().reverse()
    : stops;
}

export function sampleRamp(
  stops: string[],
  count = HEATMAP_RAMP_SAMPLES,
): string[] {
  if (stops.length <= 1 || count <= 1) return stops.slice(0, 1);
  try {
    return Array.from({ length: count }, (_, i) =>
      interpolateRamp(stops, i / (count - 1)),
    );
  } catch {
    return [...stops];
  }
}

export function rampColor(stops: string[], t: number): string {
  if (!stops.length) return '';
  try {
    return interpolateRamp(stops, t);
  } catch {
    return stops[Math.round(Math.min(Math.max(t, 0), 1) * (stops.length - 1))];
  }
}

export function heatmapCategoryLabel(
  format: ChartCategoryFormatter | undefined,
  values: Map<string, unknown>,
  label: string,
): string {
  if (!format || label === BLANK_CATEGORY) return label;
  return format(values.get(label));
}

export function visualMapMin(scale: { min: number; max: number }): number {
  return scale.max > scale.min ? scale.min : scale.max - 1;
}

export function buildHeatmapMatrix(
  config: HeatmapChartConfig,
  tokens: ChartTokens,
): HeatmapMatrix {
  const rows = (config.data ?? []) as Record<string, unknown>[];
  const x = categoryAxis();
  const y = categoryAxis();
  const placed = new Map<string, Omit<HeatmapCell, 'color'>>();

  for (const row of rows) {
    const xIndex = x.register(row[config.xColumn]);
    const yIndex = y.register(row[config.yColumn]);
    const xLabel = x.labels[xIndex];
    const yLabel = y.labels[yIndex];

    const value = toNumber(row[config.valueColumn]);
    if (value === null) continue;

    const key = `${xIndex}:${yIndex}`;
    placed.set(key, { x: xLabel, y: yLabel, xIndex, yIndex, value, row });
  }

  const unsized = [...placed.values()];
  const { min, max } = resolveScale(config, unsized);
  const stops = heatmapRampStops(config, tokens);
  const span = max - min;

  const cells: HeatmapCell[] = unsized.map((cell) => ({
    ...cell,
    color: rampColor(stops, span > 0 ? (cell.value - min) / span : 1),
  }));

  return {
    xCategories: x.labels,
    yCategories: y.labels,
    xValues: x.values,
    yValues: y.values,
    cells,
    min,
    max,
    stops,
  };
}
