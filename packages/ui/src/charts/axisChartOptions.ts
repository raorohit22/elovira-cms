/**
 * @file axisChartOptions.ts
 * @description Master Cartesian ECharts option builder for Bar, Line, and Area.
 *
 * @module components/charts/axisChartOptions
 */

import type { EChartsCoreOption } from 'echarts/core';
import {
  axisChartBase,
  buildAxisGrid,
  buildValueAxes,
  buildXAxis,
  hasSecondaryValueAxis,
  plotRows,
  resolveMark,
  resolveSeriesColors,
  resolveXAxis,
  toNumber,
  valueAxisIndex,
  type AxisChartOptionContext,
} from './axisChartCommon';
import { seriesFormatter } from './axisFormat';
import { buildReferenceLineSeries } from './referenceLines';
import { mergeDeep } from './utils';
import type { AxisChartConfig } from './types';
import {
  computeStackShares,
  pinNormalizedAxes,
  type PlottedSeries,
  type StackShares,
} from './axisChartShares';
import {
  buildBarSeries,
  buildLineSeries,
  type SeriesContext,
  BAR_MAX_WIDTH,
  BAR_CATEGORY_GAP,
  BAR_RADIUS,
  DEFAULT_LINE_WIDTH,
  SYMBOL_SIZE,
  DEFAULT_FILL_OPACITY,
  DEFAULT_STACKED_FILL_OPACITY,
} from './axisChartSeriesBuilder';

export {
  BAR_MAX_WIDTH,
  BAR_CATEGORY_GAP,
  BAR_RADIUS,
  DEFAULT_LINE_WIDTH,
  SYMBOL_SIZE,
  DEFAULT_FILL_OPACITY,
  DEFAULT_STACKED_FILL_OPACITY,
};

export type { StackShares };

export function buildStackShares(
  config: AxisChartConfig,
  hiddenSeries: string[] = [],
): StackShares {
  if (config.stacked !== 'normalized') return new Map();
  const plotted = plotSeries(config, true);
  const visible = plotted.filter((entry) => !hiddenSeries.includes(entry.series.name));
  const { type } = resolveXAxis(config, Boolean(config.horizontal));
  return computeStackShares(config, visible, plotRows(config, type, true));
}

export function buildAxisChartOption(
  config: AxisChartConfig,
  { tokens, hiddenSeries = [], width, format = {} }: AxisChartOptionContext,
): EChartsCoreOption {
  const isRTL = config.dir === 'rtl';
  const horizontal = Boolean(config.horizontal);
  const { type: xAxisType } = resolveXAxis(config, horizontal);
  const rows = plotRows(config, xAxisType);
  const colors = resolveSeriesColors(config, tokens);

  const plotted = plotSeries(config);
  const visible = plotted.filter((entry) => !hiddenSeries.includes(entry.series.name));
  const hasBars = plotted.some((entry) => entry.mark === 'bar');
  const categories = rows.map((row) => row[config.xAxis.key]);
  const xValue = (row: Record<string, unknown>) =>
    xAxisType === 'value' ? toNumber(row[config.xAxis.key]) : row[config.xAxis.key];

  const xColumnAxis = buildXAxis(config, tokens, {
    categories,
    horizontal,
    isRTL,
    inset: !horizontal && !visible.some((entry) => entry.mark === 'bar'),
    width,
  });
  const hasSecondary = hasSecondaryValueAxis(config, horizontal);
  const shares = computeStackShares(config, visible, rows);
  const valueAxis = buildValueAxes(
    pinNormalizedAxes(config, visible, shares, hasSecondary),
    tokens,
    { horizontal, isRTL, hiddenSeries },
  );
  const carriesTip = tipResolver(visible, config, rows);

  const option = {
    ...axisChartBase(tokens, hasBars ? 'shadow' : 'line'),
    grid: buildAxisGrid({ horizontal, xAxisTitle: config.xAxis.title }),
    xAxis: horizontal ? valueAxis : xColumnAxis,
    yAxis: horizontal ? xColumnAxis : valueAxis,
    series: [
      ...visible.map((entry) =>
        buildSeries(entry, config, {
          tokens,
          rows,
          horizontal,
          isRTL,
          color: colors[entry.series.name],
          yAxisIndex: valueAxisIndex(entry.series, hasSecondary),
          format: seriesFormatter(entry.series, format, horizontal),
          xValue,
          carriesTip,
          banded: isBanded(entry, plotted),
          share: shares.get(entry.series.name) ?? null,
        }),
      ),
      ...buildReferenceLineSeries(config.referenceLines, {
        tokens,
        horizontal,
        hasSecondaryValueAxis: hasSecondary,
        hasCategoryAxis: xAxisType !== 'value',
      }),
    ],
  };

  return mergeDeep(option, config.echartOptions);
}

function plotSeries(config: AxisChartConfig, quiet = false): PlottedSeries[] {
  return config.series.map((series) => {
    const mark = resolveMark(series, config, quiet);
    const stack = config.stacked && mark !== 'line' ? `${mark}:${series.stackName || 'stack'}` : undefined;
    return { series, mark, stack };
  });
}

function isBanded(entry: PlottedSeries, plotted: PlottedSeries[]): boolean {
  if (entry.mark !== 'area' || !entry.stack) return false;
  return plotted.some((other) => other !== entry && other.stack === entry.stack);
}

function buildSeries(
  entry: PlottedSeries,
  config: AxisChartConfig,
  ctx: SeriesContext,
) {
  const base =
    entry.mark === 'bar'
      ? buildBarSeries(entry, ctx)
      : buildLineSeries(entry, config, ctx);

  return mergeDeep(base, entry.series.echartOptions);
}

function tipResolver(
  visible: PlottedSeries[],
  config: AxisChartConfig,
  rows: Record<string, unknown>[],
) {
  if (!config.stacked) return () => true;
  const bars = visible.filter((entry) => entry.mark === 'bar');

  return (entry: PlottedSeries, rowIndex: number, value: number) => {
    if (!entry.stack) return true;
    const outermost = bars
      .filter((other) => other.stack === entry.stack)
      .filter((other) => {
        const val = toNumber(rows[rowIndex]?.[other.series.name]);
        return val !== null && val !== 0 && val > 0 === value > 0;
      })
      .at(-1);
    return outermost?.series.name === entry.series.name;
  };
}
