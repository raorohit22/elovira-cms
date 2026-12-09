/**
 * @file donutData.ts
 * @description Helper computations for Donut chart center metric data and tooltips.
 *
 * @module components/charts/donutData
 */

import { formatLabel, formatValue } from './format';
import type { ChartValueFormatter, DonutCenterData, DonutSlice } from './types';

export function resolveDonutCenterData(
  hovered: string | null,
  sliceByName: Map<string, DonutSlice>,
  visibleTotal: number,
  options: {
    centerLabel?: string;
    valueColumn: string;
    format?: ChartValueFormatter;
  },
): DonutCenterData {
  const shorten = (val: number) =>
    options.format ? options.format(val) : formatValue(val, 1, true);

  const slice = hovered ? sliceByName.get(hovered) : undefined;
  if (slice && !slice.hidden) {
    return {
      label: slice.label,
      value: slice.value,
      formattedValue: shorten(slice.value),
      percent: slice.percent,
    };
  }

  return {
    label: options.centerLabel ?? formatLabel(options.valueColumn),
    value: visibleTotal,
    formattedValue: shorten(visibleTotal),
    percent: undefined,
  };
}
