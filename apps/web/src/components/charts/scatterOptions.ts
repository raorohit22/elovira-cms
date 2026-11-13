/**
 * @file scatterOptions.ts
 * @description ECharts option builder for Scatter and Bubble charts.
 *
 * @module components/charts/scatterOptions
 */

import type { EChartsCoreOption } from 'echarts/core';
import {
  AXIS_LABEL_FONT_SIZE,
  BLUR_OPACITY,
  DATA_LABEL_FONT_SIZE,
  buildAxisGrid,
  buildValueAxis,
  devWarn,
  holdsWholeNumbers,
  referenceLineExtent,
} from './axisChartCommon';
import { CHART_FONT_FAMILY } from './measureText';
import { buildReferenceLineSeries } from './referenceLines';
import type { ChartTokens } from './tokens';
import { mergeDeep } from './utils';
import type {
  ChartValueFormatter,
  ChartYAxisConfig,
  ScatterChartConfig,
  ScatterSeries,
} from './types';
import {
  AXIS_INSET,
  buildScatterSeries,
  SYMBOL_OPACITY,
} from './scatterSeries';

export * from './scatterSeries';

export interface ScatterOptionContext {
  tokens: ChartTokens;
  hiddenSeries?: string[];
  format?: {
    x?: ChartValueFormatter;
    y?: ChartValueFormatter;
  };
}

function referenceLines(config: ScatterChartConfig) {
  const lines = config.referenceLines;
  const onY2 = lines?.filter((line) => line.axis === 'y2').length ?? 0;
  if (onY2) {
    devWarn(
      `Reference lines asked for axis: 'y2'. A scatter draws one pair of value axes.`,
    );
  }
  return lines;
}

function showLabels(config: ScatterChartConfig): boolean {
  if (!config.showDataLabels) return false;
  if (config.labelColumn) return true;
  devWarn(
    "showDataLabels prints point labels, but scatter chart has no label column.",
  );
  return false;
}

function buildSeries(
  entry: ScatterSeries,
  opts: { tokens: ChartTokens; isRTL: boolean; showLabels: boolean },
) {
  const { tokens, isRTL, showLabels: isLabelled } = opts;

  return {
    type: 'scatter' as const,
    name: entry.name,
    data: entry.points.map((point) => ({
      value: [point.x, point.y],
      symbolSize: point.symbolSize,
      ...(isLabelled ? { name: point.label ?? '' } : {}),
    })),
    symbol: 'circle' as const,
    itemStyle: { color: entry.color, opacity: SYMBOL_OPACITY, borderWidth: 0 },
    emphasis: { focus: 'series' as const, blurScope: 'coordinateSystem' as const },
    blur: {
      itemStyle: { opacity: SYMBOL_OPACITY * BLUR_OPACITY },
      label: { opacity: BLUR_OPACITY },
    },
    ...(isLabelled
      ? {
          label: {
            show: true,
            position: (isRTL ? 'left' : 'right') as 'left' | 'right',
            color: tokens.dataLabel,
            fontSize: DATA_LABEL_FONT_SIZE,
            formatter: (params: { name?: string }) => String(params?.name ?? ''),
          },
          labelLayout: { hideOverlap: true },
        }
      : {}),
  };
}

function valueAxis(
  axis: ChartYAxisConfig | undefined,
  tokens: ChartTokens,
  opts: {
    horizontal: boolean;
    isRTL: boolean;
    format?: ChartValueFormatter;
    name?: string;
    lines?: { dataMin?: number; dataMax?: number };
    integer: boolean;
  },
) {
  const { horizontal, isRTL, format, name, lines, integer } = opts;

  const echartOptions = mergeDeep(
    {
      scale: true,
      boundaryGap: [AXIS_INSET, AXIS_INSET] as [string, string],
      ...(name
        ? {
            name,
            nameLocation: 'end' as const,
            nameGap: 8,
            nameTextStyle: {
              color: tokens.axisTitle,
              fontSize: AXIS_LABEL_FONT_SIZE,
            },
          }
        : {}),
      ...(format
        ? { axisLabel: { formatter: (value: unknown) => format(Number(value)) } }
        : {}),
    },
    axis?.echartOptions,
  );

  return buildValueAxis({ ...axis, echartOptions }, tokens, {
    horizontal,
    isRTL,
    lines,
    integer,
  });
}

export function buildScatterOption(
  config: ScatterChartConfig,
  context: ScatterOptionContext,
): EChartsCoreOption {
  const { tokens, hiddenSeries = [], format } = context;
  const isRTL = config.dir === 'rtl';
  const series = buildScatterSeries(config, tokens);
  const visible = series.filter((entry) => !hiddenSeries.includes(entry.name));
  const labelled = showLabels(config);

  const option = {
    animation: true,
    animationDuration: 500,
    animationDurationUpdate: 300,
    textStyle: { fontFamily: CHART_FONT_FAMILY },
    grid: buildAxisGrid({ horizontal: false }),
    xAxis: valueAxis(config.xAxis, tokens, {
      horizontal: true,
      isRTL,
      format: format?.x,
      name: config.xAxis?.title,
      lines: referenceLineExtent(config.referenceLines, 'x', false),
      integer: holdsWholeNumbers(config.data ?? [], [config.xColumn]),
    }),
    yAxis: valueAxis(config.yAxis, tokens, {
      horizontal: false,
      isRTL,
      format: format?.y,
      lines: referenceLineExtent(config.referenceLines, 'y', false),
      integer: holdsWholeNumbers(config.data ?? [], [config.yColumn]),
    }),
    series: [
      ...visible.map((entry) =>
        buildSeries(entry, { tokens, isRTL, showLabels: labelled }),
      ),
      ...buildReferenceLineSeries(referenceLines(config), {
        tokens,
        horizontal: false,
        hasSecondaryValueAxis: false,
        hasCategoryAxis: false,
        hostSeriesType: 'scatter',
      }),
    ],
  };

  return mergeDeep(option, config.echartOptions);
}
