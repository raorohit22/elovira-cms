/**
 * @file sparkline.ts
 * @description SVG path and bar geometry builders for KPI NumberCard trendlines.
 *
 * @module components/charts/sparkline
 */

export interface SparklinePoint {
  x: number;
  y: number;
}

export interface SparklineBar {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SparklineGeometryOptions {
  width?: number;
  height?: number;
  inset?: number;
}

const DEFAULT_WIDTH = 100;
const DEFAULT_HEIGHT = 100;
const DEFAULT_INSET = 2;

function isPresent(value: number | null | undefined): value is number {
  return value !== null && value !== undefined && !Number.isNaN(value);
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function sparklinePoints(
  values: (number | null | undefined)[] | undefined,
  options: SparklineGeometryOptions = {},
): SparklinePoint[] {
  const width = options.width ?? DEFAULT_WIDTH;
  const height = options.height ?? DEFAULT_HEIGHT;
  const inset = options.inset ?? DEFAULT_INSET;

  const readings = (values ?? []).filter(isPresent);
  if (!readings.length) return [];

  const top = inset;
  const bottom = height - inset;
  const middle = (top + bottom) / 2;

  if (readings.length === 1) {
    return [
      { x: 0, y: middle },
      { x: width, y: middle },
    ];
  }

  const min = Math.min(...readings);
  const max = Math.max(...readings);
  const span = max - min;

  return readings.map((value, i) => ({
    x: (i * width) / (readings.length - 1),
    y: span === 0 ? middle : bottom - ((value - min) / span) * (bottom - top),
  }));
}

export function sparklineLinePath(points: SparklinePoint[]): string {
  if (!points.length) return '';
  return points
    .map(
      (point, i) => `${i === 0 ? 'M' : 'L'}${round(point.x)},${round(point.y)}`,
    )
    .join(' ');
}

export function sparklineAreaPath(
  points: SparklinePoint[],
  height = DEFAULT_HEIGHT,
): string {
  if (!points.length) return '';
  const first = points[0];
  const last = points[points.length - 1];
  return `${sparklineLinePath(points)} L${round(last.x)},${round(height)} L${round(
    first.x,
  )},${round(height)} Z`;
}

export interface SparklineBarOptions extends SparklineGeometryOptions {
  gapRatio?: number;
  minHeight?: number;
}

const DEFAULT_GAP_RATIO = 0.3;
const DEFAULT_MIN_HEIGHT = 6;

export function sparklineBars(
  values: (number | null | undefined)[] | undefined,
  options: SparklineBarOptions = {},
): SparklineBar[] {
  const width = options.width ?? DEFAULT_WIDTH;
  const height = options.height ?? DEFAULT_HEIGHT;
  const inset = options.inset ?? DEFAULT_INSET;
  const gapRatio = clamp(options.gapRatio ?? DEFAULT_GAP_RATIO, 0, 0.9);
  const minHeight = options.minHeight ?? DEFAULT_MIN_HEIGHT;

  const readings = (values ?? []).filter(isPresent);
  if (!readings.length) return [];

  const slot = width / readings.length;
  const barWidth = slot * (1 - gapRatio);

  const tallest = Math.max(height - inset, minHeight);
  const min = Math.min(...readings);
  const max = Math.max(...readings);
  const span = max - min;

  return readings.map((value, i) => {
    const fraction = span === 0 ? 0.5 : (value - min) / span;
    const barHeight = round(minHeight + fraction * (tallest - minHeight));
    return {
      x: round(i * slot + (slot - barWidth) / 2),
      y: round(height - barHeight),
      width: round(barWidth),
      height: barHeight,
    };
  });
}
