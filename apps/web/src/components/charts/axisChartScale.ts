/**
 * @file axisChartScale.ts
 * @description Value axis scaling, reference line extents, and tick resolution.
 *
 * @module components/charts/axisChartScale
 */

import { estimateTextWidth, formatValue } from './format';
import type { ChartTokens } from './tokens';
import { mergeDeep } from './utils';
import type {
  AxisChartBaseConfig,
  AxisChartSeriesConfig,
  ChartYAxisConfig,
  ReferenceLine,
} from './types';
import {
  AXIS_LABEL_FONT_SIZE,
  AXIS_LABEL_MARGIN,
  AXIS_SPLIT_NUMBER,
  DOTTED_LINE,
  EMPTY_AXIS_OPACITY,
  toNumber,
} from './axisChartConstants';

export interface ValueExtent {
  min: number;
  max: number;
}

const NICE_STEPS = [1, 2, 2.5, 5, 10];

export function roundToStep(value: number): number {
  return Number(value.toPrecision(12));
}

export function niceExtent(min: number, max: number, splits = AXIS_SPLIT_NUMBER): ValueExtent {
  if (!(max > min)) return { min, max: min + 1 };
  const rough = (max - min) / splits;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step =
    (NICE_STEPS.find((s) => rough <= s * magnitude) ?? 10) * magnitude;
  return {
    min: roundToStep(Math.floor(min / step) * step),
    max: roundToStep(Math.ceil(max / step) * step),
  };
}

export function valueExtent(
  rows: Record<string, unknown>[],
  series: AxisChartSeriesConfig[],
): ValueExtent {
  let low = Infinity;
  let high = -Infinity;
  for (const row of rows) {
    for (const one of series) {
      const value = toNumber(row[one.name]);
      if (value === null) continue;
      if (value < low) low = value;
      if (value > high) high = value;
    }
  }
  return { min: low === Infinity ? 0 : low, max: high === -Infinity ? 0 : high };
}

export function holdsWholeNumbers(
  rows: Record<string, unknown>[],
  keys: string[],
): boolean {
  return rows.every((row) =>
    keys.every((key) => {
      const value = toNumber(row[key]);
      return value === null || Number.isInteger(value);
    }),
  );
}

export function referenceLineAxis(
  line: ReferenceLine,
  hasSecondary: boolean,
): 'x' | 'y' | 'y2' {
  if (line.axis === 'x') return 'x';
  return hasSecondary && line.axis === 'y2' ? 'y2' : 'y';
}

export function referenceLineExtent(
  lines: ReferenceLine[] | undefined,
  axis: 'x' | 'y' | 'y2',
  hasSecondary: boolean,
): { dataMin?: number; dataMax?: number } {
  const values: number[] = [];
  for (const line of lines ?? []) {
    if (referenceLineAxis(line, hasSecondary) !== axis) continue;
    const value = toNumber(line.value);
    if (value !== null) values.push(value);
  }
  if (!values.length) return {};
  return { dataMin: Math.min(...values), dataMax: Math.max(...values) };
}

export function hasSecondaryValueAxis(
  config: AxisChartBaseConfig,
  horizontal = false,
): boolean {
  if (horizontal) return false;
  return config.series.some((series) => series.axis === 'y2');
}

export function valueAxisIndex(
  series: AxisChartSeriesConfig,
  hasSecondary: boolean,
): number {
  return hasSecondary && series.axis === 'y2' ? 1 : 0;
}

export function emptyAxisExtent(
  config: AxisChartBaseConfig,
  series: AxisChartSeriesConfig[],
  hidden: string[],
  lines: { dataMin?: number; dataMax?: number },
): ValueExtent | null {
  if (!series.length) return null;
  if (series.some((one) => !hidden.includes(one.name))) return null;
  const { min, max } = valueExtent(config.data ?? [], series);
  return niceExtent(
    Math.min(0, min, lines.dataMin ?? 0),
    Math.max(0, max, lines.dataMax ?? 0),
  );
}

export function drawnTick(axisConfig: ChartYAxisConfig | undefined) {
  const axisLabel = axisConfig?.echartOptions?.axisLabel as Record<string, unknown> | undefined;
  const formatter = axisLabel?.formatter;
  if (typeof formatter !== 'function') {
    return (value: number) => formatValue(value, 1, true);
  }
  return (value: number) => String(formatter(value) ?? '');
}

export function tickColumnWidth(
  config: AxisChartBaseConfig,
  series: AxisChartSeriesConfig[],
  axisConfig: ChartYAxisConfig | undefined,
): number {
  const extent = valueExtent(config.data ?? [], series);
  const ends = [axisConfig?.min ?? extent.min, axisConfig?.max ?? extent.max];
  const tick = drawnTick(axisConfig);
  const widest = Math.max(
    ...ends.map((value) =>
      estimateTextWidth(tick(value), AXIS_LABEL_FONT_SIZE),
    ),
  );
  return Math.ceil(widest) + AXIS_LABEL_MARGIN;
}

export function valueAxisReserve(config: AxisChartBaseConfig): number {
  if (!hasSecondaryValueAxis(config)) {
    return tickColumnWidth(config, config.series, config.yAxis);
  }
  const onY2 = (series: AxisChartSeriesConfig) => series.axis === 'y2';
  return (
    tickColumnWidth(
      config,
      config.series.filter((s) => !onY2(s)),
      config.yAxis,
    ) + tickColumnWidth(config, config.series.filter(onY2), config.y2Axis)
  );
}

export function valueAxisPosition(
  horizontal: boolean,
  isRTL: boolean,
  secondary: boolean,
) {
  if (horizontal) return 'bottom';
  if (isRTL) return secondary ? 'left' : 'right';
  return secondary ? 'right' : 'left';
}

export function buildValueAxis(
  axisConfig: ChartYAxisConfig | undefined,
  tokens: ChartTokens,
  opts: {
    horizontal: boolean;
    isRTL: boolean;
    secondary?: boolean;
    empty?: ValueExtent | null;
    lines?: { dataMin?: number; dataMax?: number };
    integer?: boolean;
  },
) {
  const { horizontal, isRTL, empty } = opts;
  const secondary = Boolean(opts.secondary);
  const integer = axisConfig?.integer ?? opts.integer;

  const axis = {
    type: 'value' as const,
    inverse: horizontal ? isRTL : false,
    position: valueAxisPosition(horizontal, isRTL, secondary),
    alignTicks: secondary,
    min: axisConfig?.min ?? empty?.min,
    max: axisConfig?.max ?? empty?.max,
    ...opts.lines,
    ...(integer ? { minInterval: 1 } : {}),
    splitLine: {
      show: !secondary,
      lineStyle: { color: tokens.gridline, ...DOTTED_LINE },
    },
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: {
      show: true,
      hideOverlap: true,
      showMaxLabel: true,
      margin: AXIS_LABEL_MARGIN,
      color: tokens.axisLabel,
      ...(empty ? { opacity: EMPTY_AXIS_OPACITY } : {}),
      fontSize: AXIS_LABEL_FONT_SIZE,
      formatter: (value: number) => formatValue(value, 1, true),
    },
  };

  return mergeDeep(axis, axisConfig?.echartOptions);
}

export function buildValueAxes(
  config: AxisChartBaseConfig,
  tokens: ChartTokens,
  opts: {
    horizontal: boolean;
    isRTL: boolean;
    hiddenSeries?: string[];
  },
) {
  const hidden = opts.hiddenSeries ?? [];
  const secondary = hasSecondaryValueAxis(config, opts.horizontal);
  const onY2 = (series: AxisChartSeriesConfig) =>
    secondary && series.axis === 'y2';

  const lines = (axis: 'y' | 'y2') =>
    referenceLineExtent(config.referenceLines, axis, secondary);

  const primary = buildValueAxis(config.yAxis, tokens, {
    ...opts,
    lines: lines('y'),
    integer: holdsWholeNumbers(
      config.data ?? [],
      config.series.filter((s) => !onY2(s)).map((s) => s.name),
    ),
    empty: emptyAxisExtent(
      config,
      config.series.filter((s) => !onY2(s)),
      hidden,
      lines('y'),
    ),
  });

  if (!secondary) return primary;

  return [
    primary,
    buildValueAxis(config.y2Axis, tokens, {
      ...opts,
      secondary: true,
      lines: lines('y2'),
      integer: holdsWholeNumbers(
        config.data ?? [],
        config.series.filter(onY2).map((s) => s.name),
      ),
      empty: emptyAxisExtent(
        config,
        config.series.filter(onY2),
        hidden,
        lines('y2'),
      ),
    }),
  ];
}
