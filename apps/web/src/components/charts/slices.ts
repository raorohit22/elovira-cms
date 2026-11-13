/**
 * @file slices.ts
 * @description Slices math, share rounding, legend, and tooltip item builders.
 *
 * @module components/charts/slices
 */

import { toNumber } from './axisChartCommon';
import { formatPercent } from './format';
import { paletteColors, type ChartTokens } from './tokens';
import { OTHERS_KEY, OTHERS_LABEL } from './utils';
import type {
  ChartLegendItem,
  ChartPaletteName,
  ChartTooltipItem,
  ChartValueFormatter,
  DonutChartConfig,
  DonutSlice,
  DonutSliceEvent,
} from './types';

export type SliceConfig = Pick<
  DonutChartConfig,
  | 'data'
  | 'categoryColumn'
  | 'valueColumn'
  | 'maxSlices'
  | 'order'
  | 'palette'
  | 'colors'
>;

export interface SliceContext {
  tokens: ChartTokens;
  hiddenSlices?: string[];
}

export const DEFAULT_MAX_SLICES = 9;
const MIN_MAX_SLICES = 2;
const SLICE_PALETTE: ChartPaletteName = 'categorical';

export function buildSlices(
  config: SliceConfig,
  { tokens, hiddenSlices = [] }: SliceContext,
): DonutSlice[] {
  const grouped = groupRows(config);
  const colors = paletteColors(
    config.palette,
    tokens,
    grouped.length,
    SLICE_PALETTE,
  );

  const visibleTotal = grouped.reduce(
    (sum, slice) =>
      hiddenSlices.includes(slice.name) ? sum : sum + slice.value,
    0,
  );
  const percents = roundShares(
    grouped.map((slice) =>
      hiddenSlices.includes(slice.name) || !visibleTotal
        ? 0
        : (slice.value / visibleTotal) * 100,
    ),
  );

  return grouped.map((slice, index) => {
    const hidden = hiddenSlices.includes(slice.name);
    const key = slice.isOthers ? OTHERS_KEY : slice.label;
    return {
      ...slice,
      color: config.colors?.[key] || colors[index],
      hidden,
      percent: percents[index],
    };
  });
}

function roundShares(percents: number[]): number[] {
  const floors = percents.map(Math.floor);
  const missing =
    Math.round(percents.reduce((sum, percent) => sum + percent, 0)) -
    floors.reduce((sum, floor) => sum + floor, 0);
  const rounded = [...floors];
  percents
    .map((percent, index) => ({ index, remainder: percent - floors[index] }))
    .sort(
      (a, b) =>
        b.remainder - a.remainder || percents[b.index] - percents[a.index],
    )
    .slice(0, missing)
    .forEach(({ index }) => rounded[index]++);
  return rounded.map((share, index) =>
    percents[index] > 0 && percents[index] < 1 ? percents[index] : share,
  );
}

export function drawnSlices(slices: DonutSlice[]): DonutSlice[] {
  return slices.filter((slice) => !slice.hidden && slice.value > 0);
}

export function sliceEvent(slice: DonutSlice): DonutSliceEvent {
  return {
    name: slice.name,
    label: slice.label,
    value: slice.value,
    percent: slice.percent,
    rows: slice.rows,
  };
}

export function sliceLegendItems(
  slices: DonutSlice[],
  format: ChartValueFormatter,
): ChartLegendItem[] {
  return slices.map((slice) => ({
    name: slice.name,
    label: slice.label,
    color: slice.color,
    hidden: slice.hidden,
    hint: slice.hidden ? undefined : formatPercent(slice.percent),
    weight: slice.value,
    formattedValue: format(slice.value),
  }));
}

export function sliceTooltipItem(
  slice: DonutSlice,
  format: ChartValueFormatter,
): ChartTooltipItem {
  return {
    name: slice.name,
    label: slice.label,
    color: slice.color,
    value: slice.value,
    formattedValue: format(slice.value),
    percent: slice.percent,
    kind: 'series',
  };
}

type UnsizedSlice = Omit<DonutSlice, 'color' | 'hidden' | 'percent'>;

function groupRows(config: SliceConfig): UnsizedSlice[] {
  const rows = (config.data ?? []) as Record<string, unknown>[];

  const entries = rows
    .map((row) => ({ row, value: toNumber(row[config.valueColumn]) }))
    .filter(
      (entry): entry is { row: Record<string, unknown>; value: number } =>
        entry.value !== null && entry.value >= 0,
    );
  const bySize = [...entries].sort((a, b) => b.value - a.value);

  const max = Math.max(MIN_MAX_SLICES, config.maxSlices ?? DEFAULT_MAX_SLICES);
  const keep = entries.length > max ? max - 1 : entries.length;
  const kept = new Set(bySize.slice(0, keep));
  const ordered = config.order === 'rows' ? entries : bySize;

  const seen = new Set<string>();
  const slices: UnsizedSlice[] = ordered
    .filter((entry) => kept.has(entry))
    .map((entry) => {
      const label = categoryLabel(entry.row[config.categoryColumn]);
      return {
        name: uniqueName(label, seen),
        label,
        value: entry.value,
        rows: [entry.row],
        isOthers: false,
      };
    });

  const overflow = ordered.filter((entry) => !kept.has(entry));
  if (!overflow.length) return slices;

  return [
    ...slices,
    {
      name: OTHERS_KEY,
      label: OTHERS_LABEL,
      value: overflow.reduce((sum, entry) => sum + entry.value, 0),
      rows: overflow.map((entry) => entry.row),
      isOthers: true,
    },
  ];
}

function categoryLabel(value: unknown): string {
  return value === null || value === undefined || value === ''
    ? '(Blank)'
    : String(value);
}

function uniqueName(label: string, seen: Set<string>): string {
  let name = label;
  let suffix = 2;
  while (seen.has(name)) name = `${label} (${suffix++})`;
  seen.add(name);
  return name;
}
