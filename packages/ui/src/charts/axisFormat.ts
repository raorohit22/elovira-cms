/**
 * @file axisFormat.ts
 * @description Formatter integration into ECharts axis label configurations.
 *
 * @module components/charts/axisFormat
 */

import type { AxisChartFormatters } from './seriesData';
import type {
  AxisChartBaseConfig,
  AxisChartSeriesConfig,
  ChartValueFormatter,
  EchartOptionsOverride,
} from './types';
import { resolveXAxis } from './axisChartCommon';
import { mergeDeep } from './utils';

export function applyAxisFormatters<C extends AxisChartBaseConfig>(
  config: C,
  format: AxisChartFormatters,
): C {
  const formatX = resolveXAxis(config).type === 'time' ? undefined : format.x;
  if (!formatX && !format.y && !format.y2) return config;

  const next = { ...config };
  if (formatX) {
    next.xAxis = {
      ...config.xAxis,
      echartOptions: withFormatter(config.xAxis.echartOptions, (val) => formatX(val)),
    };
  }
  if (format.y) {
    const yFormat = format.y;
    next.yAxis = {
      ...config.yAxis,
      echartOptions: withFormatter(config.yAxis?.echartOptions, (val) => yFormat(Number(val))),
    };
  }
  if (format.y2) {
    const y2Format = format.y2;
    next.y2Axis = {
      ...config.y2Axis,
      echartOptions: withFormatter(config.y2Axis?.echartOptions, (val) => y2Format(Number(val))),
    };
  }
  return next;
}

function withFormatter(
  echartOptions: EchartOptionsOverride | undefined,
  format: (value: unknown) => string,
): EchartOptionsOverride {
  return mergeDeep(
    { axisLabel: { formatter: (value: unknown) => format(value) } },
    echartOptions,
  );
}

export function seriesFormatter(
  series: AxisChartSeriesConfig,
  format: AxisChartFormatters,
  horizontal: boolean,
): ChartValueFormatter | undefined {
  const secondary = series.axis === 'y2' && !horizontal;
  return series.format ?? (secondary ? format.y2 : format.y);
}
