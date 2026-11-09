/**
 * @file axisChartConstants.ts
 * @description Constants, line styles, and common helpers for Cartesian charts.
 *
 * @module components/charts/axisChartConstants
 */

import type { ChartMark } from './types';

export const AXIS_LABEL_FONT_SIZE = 11;
export const DATA_LABEL_FONT_SIZE = 11;
export const AXIS_SPLIT_NUMBER = 5;
export const BLUR_OPACITY = 0.75;
export const EMPTY_AXIS_OPACITY = 0.7;

export const DASH_LENGTH = 3.5;
export const DASH_GAP = 3;

/**
 * Gridlines and the category baseline are drawn as fine dots rather than rules:
 * they locate a value without competing with marks.
 */
export function dottedLine(width: number) {
  return { type: [width, width * 3] as [number, number], cap: 'round' as const, width };
}

export const DOTTED_LINE = dottedLine(1);

/**
 * Texture for broken reference lines: long strokes with square ends.
 */
export function dashedLine(width: number) {
  return { type: [width * DASH_LENGTH, width * DASH_GAP] as [number, number], width };
}

/**
 * Paint order for Cartesian marks: bar under area, area under line.
 */
export const MARK_Z: Record<ChartMark, number> = { bar: 2, area: 3, line: 4 };

export const CATEGORY_LABEL_WIDTH_RATIO = 0.32;
export const MIN_CATEGORY_LABEL_WIDTH = 56;
export const TILT_ANGLE = 45;
export const TILT_SIN = Math.sin((TILT_ANGLE * Math.PI) / 180);
export const CATEGORY_LABEL_GAP = 8;
export const TILTED_LABEL_EXTENT = 72;
export const LABEL_LINE_HEIGHT = 13;
export const AXIS_LABEL_MARGIN = 8;

export const EDGE_PAD = 2;
export const LINE_AXIS_INSET = 32;
export const TIME_AXIS_SPLIT_NUMBER = 6;

/** Convert any unknown input into a valid number or null. */
export function toNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
}

export function devWarn(message: string): void {
  const isDev = typeof window !== 'undefined' ? (window as any).__DEV__ !== false : true;
  if (isDev) {
    console.warn(`[charts] ${message}`);
  }
}
