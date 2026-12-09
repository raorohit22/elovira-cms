/**
 * @file axisChartXAxis.ts
 * @description X-axis layout, time-inset padding, and label formatting for Cartesian charts.
 *
 * @module components/charts/axisChartXAxis
 */

import dayjs from 'dayjs';
import {
  formatAxisValue,
  formatTimeAxisLabel,
  formatValue,
  type TimeGrain,
} from './format';
import type { ChartTokens } from './tokens';
import { mergeDeep } from './utils';
import type { AxisChartBaseConfig } from './types';
import {
  AXIS_LABEL_FONT_SIZE,
  AXIS_LABEL_MARGIN,
  DOTTED_LINE,
  LINE_AXIS_INSET,
  TIME_AXIS_SPLIT_NUMBER,
} from './axisChartConstants';
import {
  categoryLabel,
  categoryLabelFit,
  plotWidth,
  thinnedInterval,
  withShortenedFormat,
} from './axisChartCategoryFit';
import { referenceLineExtent } from './axisChartScale';

export interface ResolvedXAxis {
  type: 'category' | 'time' | 'value';
  timeGrain?: TimeGrain;
}

export function timeInset(config: AxisChartBaseConfig, values: unknown[], width?: number) {
  const { min, max } = config.xAxis.echartOptions ?? {};
  if (min !== undefined || max !== undefined) return undefined;

  let first = Infinity;
  let last = -Infinity;
  for (const value of values) {
    const time = dayjs(value as string | number | Date).valueOf();
    if (time < first) first = time;
    if (time > last) last = time;
  }
  const plot = width ? plotWidth(config, width) : 0;
  if (!(last > first) || plot <= 2 * LINE_AXIS_INSET) return undefined;

  const padded = plot / (plot - 2 * LINE_AXIS_INSET);
  const pad = ((last - first) * (padded - 1)) / 2;
  return {
    extent: {
      min: first - pad,
      max: last + pad,
      splitNumber: Math.round(TIME_AXIS_SPLIT_NUMBER * padded),
    },
    dataRange: [first, last] as const,
  };
}

export function xAxisLabelFormat(
  type: ResolvedXAxis['type'],
  opts: {
    tokens: ChartTokens;
    timeGrain?: TimeGrain;
    labelWidth?: number;
    dataRange?: readonly [number, number];
  },
) {
  if (type === 'time') {
    return {
      formatter: (value: unknown, _index: number, extra?: { level: number }) =>
        opts.dataRange &&
        (Number(value) < opts.dataRange[0] || Number(value) > opts.dataRange[1])
          ? ''
          : formatTimeAxisLabel(value, opts.timeGrain, extra?.level),
      rich: {
        primary: {
          color: opts.tokens.axisTitle,
          fontSize: AXIS_LABEL_FONT_SIZE,
          fontWeight: 600,
        },
      },
    };
  }

  if (type === 'value') {
    return { formatter: (value: number) => formatValue(value, 1, true) };
  }

  return {
    formatter: (value: unknown) =>
      categoryLabel(formatAxisValue(value, type), opts.labelWidth),
  };
}

import { isTemporal, inferTimeGrain } from './format';

export function resolveXAxis(
  config: AxisChartBaseConfig,
  horizontal = false,
): ResolvedXAxis {
  const values = (config.data ?? []).map((row) => (row as Record<string, unknown>)[config.xAxis.key]);
  const asked = config.xAxis.type;
  const type =
    asked === 'value' && horizontal
      ? 'category'
      : (asked ?? (isTemporal(values) ? 'time' : 'category'));
  if (type !== 'time') return { type };
  return { type, timeGrain: config.xAxis.timeGrain ?? inferTimeGrain(values) };
}

export function buildXAxis(
  config: AxisChartBaseConfig,
  tokens: ChartTokens,
  opts: {
    categories: unknown[];
    horizontal: boolean;
    isRTL: boolean;
    inset: boolean;
    width?: number;
    resolvedXAxis?: ResolvedXAxis;
  },
) {
  const { categories, horizontal, isRTL, width } = opts;
  const { type, timeGrain } = opts.resolvedXAxis ?? resolveXAxis(config, horizontal);
  const inset =
    type === 'time' && opts.inset
      ? timeInset(config, categories, width)
      : undefined;
  const { rotate, labelWidth, step } = categoryLabelFit(config, {
    ...opts,
    type,
  });

  const axis = {
    type,
    ...(type === 'value'
      ? {
          scale: true,
          ...referenceLineExtent(config.referenceLines, 'x', false),
        }
      : {}),
    inverse: horizontal ? true : isRTL,
    position: horizontal ? (isRTL ? 'right' : 'left') : 'bottom',
    ...(type === 'category' ? { data: categories, boundaryGap: true } : {}),
    ...(inset ? inset.extent : {}),
    name: config.xAxis.title || undefined,
    nameLocation: 'end' as const,
    nameGap: 8,
    nameTextStyle: { color: tokens.axisTitle, fontSize: AXIS_LABEL_FONT_SIZE },
    splitLine: { show: false },
    axisLine: {
      show: true,
      lineStyle: { color: tokens.gridline, ...DOTTED_LINE },
    },
    axisTick: { show: false },
    axisLabel: {
      show: true,
      hideOverlap: true,
      ...(type === 'category' ? { showMaxLabel: true } : {}),
      margin: AXIS_LABEL_MARGIN,
      color: tokens.axisLabel,
      fontSize: AXIS_LABEL_FONT_SIZE,
      ...(labelWidth ? { width: labelWidth, overflow: 'truncate' as const } : {}),
      ...(rotate ? { rotate } : {}),
      ...(step ? { interval: thinnedInterval(categories.length, step) } : {}),
      ...xAxisLabelFormat(type, {
        tokens,
        timeGrain,
        labelWidth,
        dataRange: inset?.dataRange,
      }),
    },
  };

  return withShortenedFormat(
    mergeDeep(axis, config.xAxis.echartOptions),
    config,
    type,
    labelWidth,
  );
}
