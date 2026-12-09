/**
 * @file donutChartOptions.ts
 * @description ECharts option builder for Donut / Pie / Semi-donut charts.
 *
 * @module components/charts/donutChartOptions
 */

import type { EChartsCoreOption } from 'echarts/core';
import { BLUR_OPACITY, DATA_LABEL_FONT_SIZE } from './axisChartCommon';
import { formatPercent } from './format';
import { CHART_FONT_FAMILY } from './measureText';
import { buildSlices, drawnSlices, type SliceContext } from './slices';
import { mergeDeep } from './utils';
import type { DonutChartConfig } from './types';

const DONUT_RADIUS = ['64%', '90%'];
const DONUT_RADIUS_WITH_LABELS = ['46%', '66%'];
const HALF_RADIUS = ['74%', '100%'];
const HALF_RADIUS_WITH_LABELS = ['54%', '80%'];

export const HALF_CENTER_Y = '75%';
const SLICE_PAD_ANGLE = 1.5;
const SLICE_RADIUS = 4;
const EMPHASIS_SCALE = 4;

export function buildDonutChartOption(
  config: DonutChartConfig,
  context: SliceContext,
): EChartsCoreOption {
  const { tokens } = context;
  const isRTL = config.dir === 'rtl';
  const slices = buildSlices(config, context);
  const plotted = drawnSlices(slices);
  const sliceByName = new Map(slices.map((slice) => [slice.name, slice]));
  const isHalf = config.variant === 'half';

  const option = {
    animation: true,
    animationDuration: 500,
    animationDurationUpdate: 300,
    textStyle: { fontFamily: CHART_FONT_FAMILY },
    series: [
      {
        type: 'pie' as const,
        name: config.valueColumn,
        radius: isHalf
          ? config.showDataLabels
            ? HALF_RADIUS_WITH_LABELS
            : HALF_RADIUS
          : config.showDataLabels
            ? DONUT_RADIUS_WITH_LABELS
            : DONUT_RADIUS,
        center: ['50%', isHalf ? HALF_CENTER_Y : '50%'],
        clockwise: !isRTL,
        ...(isHalf
          ? isRTL
            ? { startAngle: 0, endAngle: 180 }
            : { startAngle: 180, endAngle: 0 }
          : null),
        padAngle: plotted.length > 1 ? SLICE_PAD_ANGLE : 0,
        itemStyle: { borderRadius: SLICE_RADIUS, borderWidth: 0 },
        avoidLabelOverlap: true,
        label: {
          show: Boolean(config.showDataLabels),
          color: tokens.dataLabel,
          fontSize: DATA_LABEL_FONT_SIZE,
          formatter: (params: { name: string; percent?: number }) => {
            const slice = sliceByName.get(params.name);
            return `${slice?.label ?? params.name} ${formatPercent(
              slice?.percent ?? params.percent ?? 0,
            )}`;
          },
        },
        labelLine: {
          show: Boolean(config.showDataLabels),
          length: 8,
          length2: 12,
          smooth: true,
          lineStyle: { width: 1, color: tokens.axisLine },
        },
        emphasis: {
          focus: 'self' as const,
          blurScope: 'series' as const,
          scaleSize: EMPHASIS_SCALE,
        },
        blur: {
          itemStyle: { opacity: BLUR_OPACITY },
          label: { opacity: BLUR_OPACITY },
          labelLine: { opacity: BLUR_OPACITY },
        },
        emptyCircleStyle: { color: tokens.gridline },
        data: plotted.map((slice) => ({
          name: slice.name,
          value: slice.value,
          itemStyle: { color: slice.color },
        })),
      },
    ],
  };

  return mergeDeep(option, config.echartOptions);
}
