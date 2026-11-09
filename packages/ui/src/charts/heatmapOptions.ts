/**
 * @file heatmapOptions.ts
 * @description ECharts option builder for 2D matrix Heatmap charts.
 *
 * @module components/charts/heatmapOptions
 */

import type { EChartsCoreOption } from 'echarts/core';
import {
  AXIS_LABEL_FONT_SIZE,
  AXIS_LABEL_MARGIN,
  DATA_LABEL_FONT_SIZE,
} from './axisChartCommon';
import { formatValue } from './format';
import { CHART_FONT_FAMILY } from './measureText';
import { insideLabelColor, type ChartTokens } from './tokens';
import { mergeDeep } from './utils';
import type {
  ChartCategoryFormatter,
  ChartValueFormatter,
  HeatmapChartConfig,
} from './types';
import {
  buildHeatmapMatrix,
  CELL_BORDER_WIDTH,
  CELL_RADIUS,
  heatmapCategoryLabel,
  hoverCellColor,
  sampleRamp,
  visualMapMin,
} from './heatmapMatrix';

export * from './heatmapMatrix';

export interface HeatmapOptionContext {
  tokens: ChartTokens;
  format?: ChartValueFormatter;
  xFormat?: ChartCategoryFormatter;
  yFormat?: ChartCategoryFormatter;
}

function categoryLabelFormatter(
  format: ChartCategoryFormatter | undefined,
  values: Map<string, unknown>,
) {
  if (!format) return {};
  return {
    formatter: (label: string) => heatmapCategoryLabel(format, values, label),
  };
}

export function buildHeatmapOption(
  config: HeatmapChartConfig,
  context: HeatmapOptionContext,
): EChartsCoreOption {
  const { tokens, format, xFormat, yFormat } = context;
  const isRTL = config.dir === 'rtl';
  const matrix = buildHeatmapMatrix(config, tokens);
  const showDataLabels = Boolean(config.showDataLabels);

  const option = {
    animation: true,
    animationDuration: 500,
    animationDurationUpdate: 300,
    textStyle: { fontFamily: CHART_FONT_FAMILY },
    grid: {
      top: 4,
      bottom: 0,
      left: 0,
      right: 4,
      outerBoundsMode: 'same' as const,
      outerBoundsContain: 'all' as const,
    },
    xAxis: {
      type: 'category' as const,
      data: matrix.xCategories,
      inverse: isRTL,
      position: 'bottom' as const,
      splitLine: { show: false },
      splitArea: { show: false },
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        hideOverlap: true,
        margin: AXIS_LABEL_MARGIN,
        color: tokens.axisLabel,
        fontSize: AXIS_LABEL_FONT_SIZE,
        ...categoryLabelFormatter(xFormat, matrix.xValues),
      },
    },
    yAxis: {
      type: 'category' as const,
      data: matrix.yCategories,
      inverse: true,
      position: (isRTL ? 'right' : 'left') as 'right' | 'left',
      splitLine: { show: false },
      splitArea: { show: false },
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        hideOverlap: true,
        margin: AXIS_LABEL_MARGIN,
        color: tokens.axisLabel,
        fontSize: AXIS_LABEL_FONT_SIZE,
        ...categoryLabelFormatter(yFormat, matrix.yValues),
      },
    },
    visualMap: {
      type: 'continuous' as const,
      show: false,
      calculable: false,
      min: visualMapMin(matrix),
      max: matrix.max,
      inRange: { color: sampleRamp(matrix.stops) },
      seriesIndex: 0,
    },
    series: [
      {
        type: 'heatmap' as const,
        name: config.valueColumn,
        itemStyle: {
          borderRadius: CELL_RADIUS,
          borderWidth: CELL_BORDER_WIDTH,
          borderColor: tokens.backdrop,
        },
        emphasis: {
          focus: 'none' as const,
          itemStyle: {
            borderColor: tokens.backdrop,
            borderWidth: CELL_BORDER_WIDTH,
            shadowBlur: 0,
            shadowColor: 'transparent',
          },
        },
        label: {
          show: showDataLabels,
          fontSize: DATA_LABEL_FONT_SIZE,
          formatter: (params: { value?: [number, number, number] }) => {
            const val = params.value?.[2] ?? 0;
            return format ? format(val) : formatValue(val, 1, true);
          },
        },
        labelLayout: { hideOverlap: true },
        data: matrix.cells.map((cell) => ({
          value: [cell.xIndex, cell.yIndex, cell.value],
          emphasis: { itemStyle: { color: hoverCellColor(cell.color) } },
          ...(showDataLabels
            ? {
                label: {
                  color: insideLabelColor(cell.color, tokens.insideLabel),
                },
              }
            : null),
        })),
      },
    ],
  };

  return mergeDeep(option, config.echartOptions);
}
