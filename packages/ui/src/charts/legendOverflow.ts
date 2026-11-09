/**
 * @file legendOverflow.ts
 * @description Enterprise legend layout ranking and dynamic overflow calculation.
 *
 * @module components/charts/legendOverflow
 */

import type { ChartLegendItem } from './types';
import { OTHERS_KEY } from './utils';

export function rankLegendItems(items: ChartLegendItem[]): ChartLegendItem[] {
  const weight = (item: ChartLegendItem) =>
    item.name === OTHERS_KEY || item.weight === undefined ? -1 : item.weight;
  return [...items].sort((a, b) => weight(b) - weight(a));
}

export function legendFit(
  widths: number[],
  room: number,
  more: (hidden: number) => number,
  gap: number,
): number {
  const all =
    widths.reduce((sum, width) => sum + width, 0) +
    gap * Math.max(0, widths.length - 1);
  if (all <= room) return widths.length;

  let fit = 0;
  let used = 0;
  for (let count = 0; count < widths.length && used <= room; count++) {
    if (used + more(widths.length - count) <= room) fit = count;
    used += widths[count] + gap;
  }
  return fit;
}
