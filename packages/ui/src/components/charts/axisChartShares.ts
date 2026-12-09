/**
 * @file axisChartShares.ts
 * @description 100% normalized stack share calculations and axis pinning.
 *
 * @module components/charts/axisChartShares
 */

import { formatPercent } from './format';
import { mergeDeep } from './utils';
import type {
  AxisChartConfig,
  AxisChartSeriesConfig,
  ChartMark,
  ChartYAxisConfig,
} from './types';
import { devWarn, toNumber, valueAxisIndex } from './axisChartCommon';

const NORMALIZED_MIN = 0;
const NORMALIZED_MAX = 100;

export interface PlottedSeries {
  series: AxisChartSeriesConfig;
  mark: ChartMark;
  stack?: string;
}

export type StackShares = Map<string, (number | null)[]>;

export function computeStackShares(
  config: AxisChartConfig,
  visible: PlottedSeries[],
  rows: Record<string, unknown>[],
): StackShares {
  const shares: StackShares = new Map();
  if (config.stacked !== 'normalized') return shares;

  const groups = new Map<string, PlottedSeries[]>();
  for (const entry of visible) {
    if (!entry.stack) continue;
    groups.set(entry.stack, [...(groups.get(entry.stack) ?? []), entry]);
  }

  for (const group of groups.values()) {
    if (group.length < 2) continue;

    const totals = rows.map((row) =>
      group.reduce(
        (sum, entry) => sum + Math.abs(toNumber(row[entry.series.name]) ?? 0),
        0,
      ),
    );

    for (const entry of group) {
      shares.set(
        entry.series.name,
        rows.map((row, index) => {
          const value = toNumber(row[entry.series.name]);
          if (value === null || !totals[index]) return null;
          return (value / totals[index]) * NORMALIZED_MAX;
        }),
      );
    }
  }

  return shares;
}

export function pinNormalizedAxes(
  config: AxisChartConfig,
  visible: PlottedSeries[],
  shares: StackShares,
  hasSecondary: boolean,
): AxisChartConfig {
  if (!shares.size) return config;

  const pinned = new Set<number>();
  for (const entry of visible) {
    if (shares.has(entry.series.name)) {
      pinned.add(valueAxisIndex(entry.series, hasSecondary));
    }
  }

  for (const entry of visible) {
    if (shares.has(entry.series.name)) continue;
    if (!pinned.has(valueAxisIndex(entry.series, hasSecondary))) continue;
    devWarn(
      `stacked: "normalized" pins value axis to 0-100, but series "${entry.series.name}" has no stack.`,
    );
  }

  return {
    ...config,
    ...(pinned.has(0) ? { yAxis: pinValueAxis(config.yAxis, 'yAxis') } : {}),
    ...(pinned.has(1) ? { y2Axis: pinValueAxis(config.y2Axis, 'y2Axis') } : {}),
  };
}

function pinValueAxis(
  axis: ChartYAxisConfig | undefined,
  name: string,
): ChartYAxisConfig {
  const overridden =
    (axis?.min !== undefined && axis.min !== NORMALIZED_MIN) ||
    (axis?.max !== undefined && axis.max !== NORMALIZED_MAX);
  if (overridden) {
    devWarn(
      `stacked: "normalized" pins ${name} to 0-100; min/max set on it is ignored.`,
    );
  }
  return {
    ...axis,
    min: NORMALIZED_MIN,
    max: NORMALIZED_MAX,
    echartOptions: mergeDeep(axis?.echartOptions ?? {}, {
      axisLabel: { formatter: (value: number) => formatPercent(value) },
    }),
  };
}
