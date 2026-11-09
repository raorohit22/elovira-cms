/**
 * @file axisChartCategoryFit.ts
 * @description Category axis label fit, tilting, thinning, and truncation logic.
 *
 * @module components/charts/axisChartCategoryFit
 */

import { estimateTextWidth, formatAxisValue, truncateMiddleToWidth } from './format';
import { mergeDeep } from './utils';
import type { AxisChartBaseConfig } from './types';
import {
  AXIS_LABEL_FONT_SIZE,
  CATEGORY_LABEL_GAP,
  CATEGORY_LABEL_WIDTH_RATIO,
  EDGE_PAD,
  LABEL_LINE_HEIGHT,
  MIN_CATEGORY_LABEL_WIDTH,
  TILT_ANGLE,
  TILT_SIN,
  TILTED_LABEL_EXTENT,
} from './axisChartConstants';
import { valueAxisReserve } from './axisChartScale';

export interface CategoryLabelFit {
  rotate: number;
  labelWidth?: number;
  step?: number;
}

export function tiltedLabelWidth(): number {
  return Math.floor(
    (TILTED_LABEL_EXTENT - LABEL_LINE_HEIGHT * TILT_SIN) / TILT_SIN,
  );
}

export function plotWidth(config: AxisChartBaseConfig, width: number): number {
  return width - 2 * EDGE_PAD - valueAxisReserve(config);
}

export function categorySlotWidth(
  config: AxisChartBaseConfig,
  opts: { categories: unknown[]; width?: number },
): number | undefined {
  if (!opts.width || !opts.categories.length) return undefined;
  const plot = plotWidth(config, opts.width);
  return plot > 0 ? plot / opts.categories.length : undefined;
}

export function categoryLabelWidth(width?: number): number | undefined {
  if (!width) return undefined;
  return Math.max(
    MIN_CATEGORY_LABEL_WIDTH,
    Math.round(width * CATEGORY_LABEL_WIDTH_RATIO),
  );
}

export function categoryLabel(label: string, labelWidth?: number): string {
  if (!labelWidth) return label;
  return truncateMiddleToWidth(label, labelWidth - 1, AXIS_LABEL_FONT_SIZE);
}

export function drawnLabel(config: AxisChartBaseConfig) {
  const axisLabel = config.xAxis.echartOptions?.axisLabel as Record<string, unknown> | undefined;
  const formatter = axisLabel?.formatter;
  if (typeof formatter !== 'function') {
    return (value: unknown) => formatAxisValue(value, 'category');
  }
  return (value: unknown, index: number) => String(formatter(value, index) ?? '');
}

export function fitsFlat(
  categories: unknown[],
  label: (value: unknown, index: number) => string,
  slot: number,
): boolean {
  return categories.every(
    (value, index) =>
      estimateTextWidth(label(value, index), AXIS_LABEL_FONT_SIZE) +
        CATEGORY_LABEL_GAP <=
      slot,
  );
}

export function thinnedInterval(count: number, step: number): (index: number) => boolean {
  const last = count - 1;
  const gaps = Math.max(1, Math.floor(last / step));
  const labelled = new Set(
    Array.from({ length: gaps + 1 }, (_, i) => Math.round((i * last) / gaps)),
  );
  return (index: number) => labelled.has(index);
}

export function categoryLabelFit(
  config: AxisChartBaseConfig,
  opts: {
    categories: unknown[];
    horizontal: boolean;
    isRTL: boolean;
    width?: number;
    type: 'category' | 'time' | 'value';
  },
): CategoryLabelFit {
  const { type, horizontal, isRTL, width } = opts;
  if (type !== 'category') return { rotate: 0 };
  if (horizontal) return { rotate: 0, labelWidth: categoryLabelWidth(width) };

  const slot = categorySlotWidth(config, opts);
  const label = drawnLabel(config);
  if (!slot || fitsFlat(opts.categories, label, slot)) return { rotate: 0 };

  const flat = Math.floor(slot - CATEGORY_LABEL_GAP);
  const tilted = tiltedLabelWidth();
  if (flat >= tilted) return { rotate: 0, labelWidth: flat };

  if (slot * TILT_SIN >= LABEL_LINE_HEIGHT + CATEGORY_LABEL_GAP) {
    return {
      rotate: isRTL ? -TILT_ANGLE : TILT_ANGLE,
      labelWidth: tilted,
    };
  }

  const widest = opts.categories.reduce(
    (max: number, value, index) =>
      Math.max(
        max,
        estimateTextWidth(label(value, index), AXIS_LABEL_FONT_SIZE),
      ),
    0,
  );
  const drawn = Math.min(widest, tilted);
  const narrowed = slot - Math.max(0, drawn - slot) / opts.categories.length;
  return {
    rotate: 0,
    labelWidth: widest > tilted ? tilted : undefined,
    step: Math.ceil((drawn + CATEGORY_LABEL_GAP) / narrowed),
  };
}

export function withShortenedFormat<A extends { axisLabel?: Record<string, unknown> }>(
  axis: A,
  config: AxisChartBaseConfig,
  type: 'category' | 'time' | 'value',
  labelWidth: number | undefined,
): A {
  const axisLabel = config.xAxis.echartOptions?.axisLabel as Record<string, unknown> | undefined;
  const formatter = axisLabel?.formatter;
  if (type !== 'category' || !labelWidth || typeof formatter !== 'function') {
    return axis;
  }
  const label = drawnLabel(config);
  return mergeDeep(axis, {
    axisLabel: {
      formatter: (value: unknown, index: number) =>
        categoryLabel(label(value, index), labelWidth),
    },
  });
}
