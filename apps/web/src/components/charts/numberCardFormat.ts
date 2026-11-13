/**
 * @file numberCardFormat.ts
 * @description Delta calculation, direction, tone, and value formatting for NumberCard.
 *
 * @module components/charts/numberCardFormat
 */

import { formatValue } from './format';

export type DeltaDirection = 'up' | 'down' | 'flat';
export type DeltaTone = 'positive' | 'negative' | 'neutral';

export type DeltaConfig = {
  delta?: number | null;
  deltaPrefix?: string;
  deltaSuffix?: string;
  deltaFormat?: (value: number) => string;
  negativeIsBetter?: boolean;
};

function isPresent(value: number | null | undefined): value is number {
  return value !== null && value !== undefined && !Number.isNaN(value);
}

export function deltaDirection(config: DeltaConfig): DeltaDirection {
  const { delta } = config;
  if (!isPresent(delta)) return 'flat';
  if (formatCardDelta(config, delta) === formatCardDelta(config, 0)) {
    return 'flat';
  }
  return delta > 0 ? 'up' : 'down';
}

export function deltaTone(config: DeltaConfig): DeltaTone {
  const direction = deltaDirection(config);
  if (direction === 'flat') return 'neutral';
  const better = config.negativeIsBetter ? 'down' : 'up';
  return direction === better ? 'positive' : 'negative';
}

export function formatCardValue(
  config: { prefix?: string; suffix?: string; format?: (value: number) => string },
  value: number | string | null | undefined,
): string {
  if (typeof value === 'string') return value;
  if (!isPresent(value)) return '';
  const formatted = config.format ? config.format(value) : formatValue(value);
  return `${config.prefix ?? ''}${formatted}${config.suffix ?? ''}`;
}

export function formatCardDelta(
  config: DeltaConfig,
  delta: number | null | undefined,
): string {
  if (!isPresent(delta)) return '';
  const magnitude = Math.abs(delta);
  const formatted = config.deltaFormat
    ? config.deltaFormat(magnitude)
    : formatValue(magnitude, undefined, true);
  return `${config.deltaPrefix ?? ''}${formatted}${config.deltaSuffix ?? ''}`;
}
