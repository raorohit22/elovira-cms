/**
 * @file seriesData.ts
 * @description Series normalization and format extraction for Cartesian charts.
 *
 * @module components/charts/seriesData
 */

import type {
  AxisChartBaseConfig,
  AxisChartProps,
  AxisChartSeriesConfig,
  ChartCategoryFormatter,
  ChartTooltipColumn,
  ChartValueAxisOptions,
  ChartValueFormatter,
  ChartYAxisConfig,
  SeriesStyle,
} from './types';
import { formatLabel } from './format';
import { devWarn } from './axisChartConstants';
import { OTHERS_KEY, OTHERS_LABEL } from './utils';
import { capSeries, pivot, seriesWeights } from './seriesPivot';

export { seriesWeights };

export interface AxisChartFormatters {
  x?: ChartCategoryFormatter;
  y?: ChartValueFormatter;
  y2?: ChartValueFormatter;
}

export type ResolvedTooltipColumn = ChartTooltipColumn & { label: string };

export interface NormalizedAxisChart {
  config: AxisChartBaseConfig;
  format: AxisChartFormatters;
  tooltipColumns: ResolvedTooltipColumn[];
}

export function seriesLabel(series: AxisChartSeriesConfig): string {
  return series.label ?? formatLabel(series.name);
}

const LOOK_KEYS = [
  'showDataLabels',
  'smooth',
  'showDataPoints',
  'dashed',
  'connectNulls',
] as const;

function toColumns(value?: string | string[]): string[] {
  if (!value) return [];
  return Array.isArray(value) ? value.filter(Boolean) : [value];
}

function styleWithoutAxis(style?: SeriesStyle): SeriesStyle | undefined {
  if (!style) return undefined;
  return Object.fromEntries(
    Object.entries(style).filter(([key]) => key !== 'axis')
  ) as SeriesStyle;
}

function seriesLook(props: AxisChartProps, style?: SeriesStyle) {
  const look: Partial<Record<(typeof LOOK_KEYS)[number], boolean>> = {};
  for (const key of LOOK_KEYS) {
    const value = style?.[key] ?? props[key];
    if (value !== undefined) look[key] = value;
  }
  return look;
}

function buildSeries(
  name: string,
  axis: 'y' | 'y2',
  props: AxisChartProps,
): AxisChartSeriesConfig {
  const style = props.seriesConfig?.[name];
  return {
    ...(props.splitBy && axis === 'y' ? { label: name } : {}),
    ...(name === OTHERS_KEY ? { label: OTHERS_LABEL } : {}),
    ...styleWithoutAxis(style),
    ...seriesLook(props, style),
    ...(axis === 'y2' ? { axis } : {}),
    name,
  };
}

function toValueAxis(
  options?: ChartValueAxisOptions,
): ChartYAxisConfig | undefined {
  if (!options) return undefined;
  return {
    title: options.title,
    min: options.min,
    max: options.max,
    integer: options.integer,
    echartOptions: options.echartOptions,
  };
}

export function normalizeAxisChartProps(props: AxisChartProps): NormalizedAxisChart {
  const rows = (props.data ?? []) as Record<string, unknown>[];
  const yColumns = toColumns(props.y);
  const y2Columns = toColumns(props.y2);

  if (props.splitBy && yColumns.length > 1) {
    devWarn(
      `splitBy="${props.splitBy}" reads long data with one value column. Reading y as "${yColumns[0]}" and ignoring the rest.`,
    );
  }

  const tooltipColumns = (props.tooltipColumns ?? []).map((column) => ({
    ...column,
    label: column.label ?? formatLabel(column.name),
  }));

  const { data, names: primary } = props.splitBy
    ? capSeries(
        pivot(rows, props.x, yColumns[0], props.splitBy, [
          ...y2Columns,
          ...tooltipColumns.map((col) => col.name),
        ]),
        props.maxSeries,
      )
    : { data: rows, names: yColumns };

  const clobbered = props.splitBy
    ? tooltipColumns.filter((col) => primary.includes(col.name))
    : [];

  const shadowed = y2Columns.filter((name) => primary.includes(name));

  const names = [
    ...primary.map((name) => ({ name, axis: 'y' as const })),
    ...y2Columns
      .filter((name) => !shadowed.includes(name))
      .map((name) => ({ name, axis: 'y2' as const })),
  ];

  return {
    config: {
      data,
      xAxis: {
        key: props.x,
        type: props.xAxis?.type,
        timeGrain: props.xAxis?.timeGrain,
        title: props.xAxis?.title,
        echartOptions: props.xAxis?.echartOptions,
      },
      yAxis: toValueAxis(props.yAxis),
      y2Axis: toValueAxis(props.y2Axis),
      series: names.map(({ name, axis }) => buildSeries(name, axis, props)),
      referenceLines: props.referenceLines,
      title: props.title,
      subtitle: props.subtitle,
      palette: props.palette,
      dir: props.dir,
      echartOptions: props.echartOptions,
    },
    format: {
      x: props.xAxis?.format,
      y: props.yAxis?.format,
      y2: props.y2Axis?.format,
    },
    tooltipColumns: tooltipColumns.filter((col) => !clobbered.includes(col)),
  };
}
