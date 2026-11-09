/**
 * @file palette.ts
 * @description Enterprise ECharts Palette & Ramp Computations.
 *
 * Implements:
 * - Categorical, sequential, and diverging palette resolution.
 * - Luminance and contrast checks for data labels inside marks.
 * - Translucent color helpers.
 *
 * @module components/charts/palette
 */

import type { ChartTokens } from './tokens';
import type { ChartPalette, ChartPaletteName } from './types';

export const CHART_CATEGORICAL_LENGTH = 10;
export const CHART_SEQUENTIAL_LENGTH = 9;
export const CHART_DIVERGING_LENGTH = 9;

export const LIGHT_CATEGORICAL = [
  '#2283c3',
  '#84c5f9',
  '#289e60',
  '#84d4a1',
  '#753cbb',
  '#bb9df1',
  '#c98c28',
  '#f5ca8e',
  '#c54b58',
  '#fca0a4',
];

export const LIGHT_SEQUENTIAL = [
  '#095895',
  '#2283c3',
  '#4eacdf',
  '#71bde5',
  '#91ccec',
  '#9cd1ee',
  '#b8def2',
  '#dceef9',
  '#edf7fc',
];

export const LIGHT_DIVERGING = [
  '#366ea3',
  '#5b8ec1',
  '#81b0de',
  '#a9d2fb',
  '#fbf1c7',
  '#eec88c',
  '#e09e62',
  '#ce7249',
  '#b5473f',
];

export const DARK_CATEGORICAL = [
  '#137ab9',
  '#7bbbef',
  '#189557',
  '#7aca98',
  '#6d32b1',
  '#b294e7',
  '#bf8319',
  '#ebc085',
  '#ba4250',
  '#f2979b',
];

export const DARK_SEQUENTIAL = [
  '#074677',
  '#1b699c',
  '#3e8ab2',
  '#5a97b7',
  '#74a3bd',
  '#7da7be',
  '#93b2c2',
  '#b4c2cb',
  '#c1c9cd',
];

export const DARK_DIVERGING = [
  '#2a6296',
  '#4f82b4',
  '#75a3d1',
  '#9cc5ee',
  '#eee4ba',
  '#e1bb80',
  '#d39256',
  '#c1663d',
  '#a73b34',
];

export function pickSeriesColor(ramp: string[], index: number): string {
  if (!ramp.length) return LIGHT_CATEGORICAL[0];
  return ramp[index % ramp.length];
}

const SEQUENTIAL_SPAN = 7;
const SEQUENTIAL_MAX_STEP = 3;

function sequentialStops(ramp: string[], count: number): string[] {
  if (count === 1) return [ramp[0]];
  if (count > ramp.length) {
    return Array.from({ length: count }, (_, i) => pickSeriesColor(ramp, i));
  }
  const lastIndex = Math.min(Math.max(SEQUENTIAL_SPAN, count), ramp.length) - 1;
  return Array.from(
    { length: count },
    (_, i) =>
      ramp[
        Math.min(
          Math.round((i * lastIndex) / (count - 1)),
          i * SEQUENTIAL_MAX_STEP,
        )
      ],
  );
}

function divergingStops(ramp: string[], count: number): string[] {
  if (count === 1) return [ramp[0]];
  if (count > ramp.length) {
    return Array.from({ length: count }, (_, i) => pickSeriesColor(ramp, i));
  }
  const lastIndex = ramp.length - 1;
  return Array.from(
    { length: count },
    (_, i) => ramp[Math.round((i * lastIndex) / (count - 1))],
  );
}

function rampSlots(
  name: ChartPaletteName,
  tokens: ChartTokens,
  count: number,
): string[] {
  if (count <= 0) return [];
  const cycle = (ramp: string[]) =>
    Array.from({ length: count }, (_, i) => pickSeriesColor(ramp, i));

  if (name === 'categorical') return cycle(tokens.categorical);
  const ramp = name === 'diverging' ? tokens.diverging : tokens.sequential;
  if (!ramp.length) return cycle(tokens.categorical);
  return name === 'diverging'
    ? divergingStops(ramp, count)
    : sequentialStops(ramp, count);
}

function namedRamp(name: ChartPaletteName, tokens: ChartTokens): string[] {
  if (name === 'categorical') return tokens.categorical;
  const ramp = name === 'diverging' ? tokens.diverging : tokens.sequential;
  return ramp.length ? ramp : tokens.categorical;
}

export const DEFAULT_PALETTE: ChartPaletteName = 'categorical';

export function paletteColors(
  palette: ChartPalette | undefined,
  tokens: ChartTokens,
  count: number,
  fallback: ChartPaletteName = 'sequential',
): string[] {
  const explicit = Array.isArray(palette) ? palette : undefined;
  if (explicit?.length) {
    if (count <= 0) return [];
    return Array.from({ length: count }, (_, i) => pickSeriesColor(explicit, i));
  }
  return rampSlots(
    typeof palette === 'string' ? palette : fallback,
    tokens,
    count,
  );
}

export function rampStops(
  palette: ChartPalette | undefined,
  tokens: ChartTokens,
  fallback: ChartPaletteName = 'sequential',
): string[] {
  const explicit = Array.isArray(palette) ? palette : undefined;
  if (explicit?.length) return [...explicit];
  return namedRamp(typeof palette === 'string' ? palette : fallback, tokens);
}

export function translucent(color: string, percent: number): string {
  return `color-mix(in srgb, ${color} ${percent}%, transparent)`;
}

const DARK_FILL_LUMINANCE = 0.22;

export function insideLabelColor(background: string, fallback: string): string {
  const luminance = hexLuminance(background);
  if (luminance === null) return fallback;
  return luminance < DARK_FILL_LUMINANCE ? '#ffffff' : fallback;
}

function hexLuminance(color: string): number | null {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim());
  if (!match) return null;
  const hex =
    match[1].length === 3
      ? match[1]
          .split('')
          .map((c) => c + c)
          .join('')
      : match[1];
  const channels = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const linear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  const [r, g, b] = channels.map(linear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
