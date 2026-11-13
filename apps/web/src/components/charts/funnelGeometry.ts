/**
 * @file funnelGeometry.ts
 * @description SVG trapezoid paths, top corner rounding, and stage calculations.
 *
 * @module components/charts/funnelGeometry
 */

import { toNumber } from './axisChartCommon';
import type { ChartDir, FunnelChartConfig, FunnelStage } from './types';

export interface FunnelShape {
  index: number;
  d: string;
}

export interface FunnelShapeOptions {
  width?: number;
  height?: number;
  dir?: ChartDir;
  radiusX?: number;
  radiusY?: number;
}

const DEFAULT_WIDTH = 1000;
const DEFAULT_HEIGHT = 100;
const CORNER = 4;
const REFERENCE_WIDTH = 640;
const REFERENCE_HEIGHT = 160;

export function buildFunnelStages(config: FunnelChartConfig): FunnelStage[] {
  const rows = (config.data ?? []) as Record<string, unknown>[];
  const raw = rows
    .map((row) => {
      const name = stageName(row[config.categoryColumn]);
      return {
        row,
        name,
        label: stageLabel(name),
        value: toNumber(row[config.valueColumn]),
      };
    })
    .filter(
      (
        stage,
      ): stage is {
        row: Record<string, unknown>;
        name: string;
        label: string;
        value: number;
      } => stage.value !== null && stage.value >= 0,
    );

  const first = raw[0]?.value ?? 0;

  return raw.map((stage, index) => {
    const previous = index === 0 ? first : raw[index - 1].value;
    return {
      index,
      name: stage.name,
      label: stage.label,
      value: stage.value,
      row: stage.row,
      percentOfFirst: share(stage.value, first),
      percentOfPrevious: share(stage.value, previous),
    };
  });
}

export function funnelShapes(
  values: number[],
  options: FunnelShapeOptions = {},
): FunnelShape[] {
  const width = options.width ?? DEFAULT_WIDTH;
  const height = options.height ?? DEFAULT_HEIGHT;
  const rtl = options.dir === 'rtl';
  const radiusX = options.radiusX ?? (width * CORNER) / REFERENCE_WIDTH;
  const radiusY = options.radiusY ?? (height * CORNER) / REFERENCE_HEIGHT;

  if (!values.length) return [];

  const max = Math.max(0, ...values.map(present));
  const columnWidth = width / values.length;

  const top = (value: number) =>
    max <= 0 ? height : height - (present(value) / max) * height;

  return values.map((value, index) => {
    const next = index === values.length - 1 ? value : values[index + 1];
    const start = index * columnWidth;
    const end = start + columnWidth;
    const x0 = rtl ? width - start : start;
    const x1 = rtl ? width - end : end;
    const y0 = top(value);
    const y1 = top(next);
    const dx = x1 - x0;
    const dy = y1 - y0;

    const near = corner(radiusX, radiusY, columnWidth, height - y0);
    const far = corner(radiusX, radiusY, columnWidth, height - y1);
    const tNear = near.x / columnWidth;
    const tFar = far.x / columnWidth;

    return {
      index,
      d: [
        `M ${point(x0, y0 + near.y)}`,
        `Q ${point(x0, y0)} ${point(x0 + dx * tNear, y0 + dy * tNear)}`,
        `L ${point(x1 - dx * tFar, y1 - dy * tFar)}`,
        `Q ${point(x1, y1)} ${point(x1, y1 + far.y)}`,
        `L ${point(x1, height)}`,
        `L ${point(x0, height)}`,
        'Z',
      ].join(' '),
    };
  });
}

function corner(
  radiusX: number,
  radiusY: number,
  edgeX: number,
  edgeY: number,
) {
  if (radiusX <= 0 || radiusY <= 0) return { x: 0, y: 0 };
  const scale = Math.min(1, edgeX / 2 / radiusX, edgeY / 2 / radiusY);
  return { x: radiusX * scale, y: radiusY * scale };
}

function present(value: number): number {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

function share(value: number, of: number): number {
  return of > 0 ? (value / of) * 100 : 0;
}

function stageName(value: unknown): string {
  return value === null || value === undefined ? '' : String(value);
}

function stageLabel(name: string): string {
  return name === '' ? '(Blank)' : name;
}

function point(x: number, y: number): string {
  return `${round(x)},${round(y)}`;
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
