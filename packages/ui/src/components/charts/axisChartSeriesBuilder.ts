/**
 * @file axisChartSeriesBuilder.ts
 * @description Bar and Line series option builders for Cartesian axis charts.
 *
 * @module components/charts/axisChartSeriesBuilder
 */

import { formatPercent, formatValue } from './format';
import { insideLabelColor, type ChartTokens } from './tokens';
import {
  dashedLine,
  toNumber,
  DATA_LABEL_FONT_SIZE,
  MARK_Z,
} from './axisChartCommon';
import type { AxisChartConfig, ChartValueFormatter } from './types';
import type { PlottedSeries } from './axisChartShares';

export const BAR_MAX_WIDTH = 32;
export const BAR_CATEGORY_GAP = '38%';
export const BAR_RADIUS = 4;
export const DEFAULT_LINE_WIDTH = 2;
export const SYMBOL_SIZE = 6;
export const DEFAULT_FILL_OPACITY = 0.16;
export const DEFAULT_STACKED_FILL_OPACITY = 0.75;
export const GRADIENT_FADE = 0.1;

export interface SeriesContext {
  tokens: ChartTokens;
  rows: Record<string, unknown>[];
  horizontal: boolean;
  isRTL: boolean;
  color: string;
  yAxisIndex: number;
  xValue: (row: Record<string, unknown>) => unknown;
  carriesTip: (entry: PlottedSeries, rowIndex: number, value: number) => boolean;
  banded: boolean;
  format?: ChartValueFormatter;
  share: (number | null)[] | null;
}

export function borderRadius(value: number, horizontal: boolean, isRTL: boolean) {
  if (!value) return 0;
  if (!horizontal) {
    return value > 0 ? [BAR_RADIUS, BAR_RADIUS, 0, 0] : [0, 0, BAR_RADIUS, BAR_RADIUS];
  }
  return value > 0 !== isRTL
    ? [0, BAR_RADIUS, BAR_RADIUS, 0]
    : [BAR_RADIUS, 0, 0, BAR_RADIUS];
}

export function barLabelPosition(
  entry: PlottedSeries,
  horizontal: boolean,
  isRTL: boolean,
) {
  if (entry.stack) return 'inside' as const;
  if (horizontal) return isRTL ? ('left' as const) : ('right' as const);
  return 'top' as const;
}

export function buildBarSeries(entry: PlottedSeries, ctx: SeriesContext) {
  const { series } = entry;
  const { rows, horizontal, isRTL, color, tokens, carriesTip, yAxisIndex } = ctx;

  const data = rows.map((row, index) => {
    const at = ctx.xValue(row);
    const value = ctx.share ? ctx.share[index] : toNumber(row[series.name]);
    const point = horizontal ? [value, at] : [at, value];
    const rounded =
      value !== null && carriesTip(entry, index, value)
        ? borderRadius(value, horizontal, isRTL)
        : 0;
    return { value: point, itemStyle: { borderRadius: rounded } };
  });

  const position = barLabelPosition(entry, horizontal, isRTL);

  return {
    type: 'bar' as const,
    name: series.name,
    data,
    yAxisIndex,
    z: MARK_Z.bar,
    stack: entry.stack,
    barMaxWidth: BAR_MAX_WIDTH,
    barCategoryGap: BAR_CATEGORY_GAP,
    itemStyle: { color },
    emphasis: { disabled: true },
    label: {
      show: Boolean(series.showDataLabels),
      position,
      color:
        position === 'inside'
          ? insideLabelColor(color, tokens.insideLabel)
          : tokens.dataLabel,
      fontSize: DATA_LABEL_FONT_SIZE,
      formatter: (params: { value?: [unknown, unknown] }) =>
        plottedLabel(horizontal ? params.value?.[0] : params.value?.[1], ctx),
    },
    labelLayout: { hideOverlap: true },
  };
}

export function buildLineSeries(
  entry: PlottedSeries,
  _config: AxisChartConfig,
  ctx: SeriesContext,
) {
  const { series, mark } = entry;
  const { rows, color, tokens, yAxisIndex, banded } = ctx;
  const labelsOnly = Boolean(series.showDataLabels && !series.showDataPoints);

  const data = rows.map((row, index) => [
    ctx.xValue(row),
    ctx.share ? ctx.share[index] : toNumber(row[series.name]),
  ]);

  const base = {
    type: 'line' as const,
    name: series.name,
    data,
    yAxisIndex,
    z: MARK_Z[mark],
    stack: entry.stack,
    connectNulls: Boolean(series.connectNulls),
    smooth: Boolean(series.smooth),
    showSymbol: Boolean(series.showDataPoints || series.showDataLabels),
    symbol: 'circle' as const,
    symbolSize: labelsOnly ? 0 : SYMBOL_SIZE,
    itemStyle: { color },
    lineStyle: {
      color,
      width: DEFAULT_LINE_WIDTH,
      type: series.dashed ? dashedLine(DEFAULT_LINE_WIDTH).type : ('solid' as const),
    },
    emphasis: { disabled: true },
    label: {
      show: Boolean(series.showDataLabels),
      position: 'top' as const,
      color: tokens.dataLabel,
      fontSize: DATA_LABEL_FONT_SIZE,
      formatter: (params: { value?: [unknown, unknown] }) =>
        plottedLabel(params.value?.[1], ctx),
    },
    labelLayout: { hideOverlap: true },
  };

  if (mark !== 'area') return base;
  return { ...base, areaStyle: fillStyle(color, banded) };
}

export function plottedLabel(value: unknown, ctx: SeriesContext): string {
  if (value === null || value === undefined || (typeof value === 'number' && Number.isNaN(value))) return '';
  if (ctx.share) return formatPercent(Number(value));
  return ctx.format ? ctx.format(Number(value)) : formatValue(Number(value), 1, true);
}

export function fillStyle(color: string, banded: boolean) {
  const opacity = banded ? DEFAULT_STACKED_FILL_OPACITY : DEFAULT_FILL_OPACITY;
  if (banded) return { color, opacity };

  const top = withAlpha(color, opacity);
  const bottom = withAlpha(color, opacity * GRADIENT_FADE);
  if (!top || !bottom) return { color, opacity };

  return {
    color: {
      type: 'linear' as const,
      x: 0,
      y: 0,
      x2: 0,
      y2: 1,
      colorStops: [
        { offset: 0, color: top },
        { offset: 1, color: bottom },
      ],
    },
    opacity: 1,
  };
}

export function withAlpha(color: string, alpha: number): string | null {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color?.trim() ?? '');
  if (!match) return null;

  const hex =
    match[1].length === 3
      ? match[1].split('').map((c) => c + c).join('')
      : match[1];

  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgba(${r}, ${g}, ${b}, ${Number(alpha.toFixed(3))})`;
}
