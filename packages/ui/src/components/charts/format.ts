/**
 * @file format.ts
 * @description Enterprise Value, Date, and Axis Formatting Utilities.
 *
 * Implements:
 * - Number compact formatting with Intl.NumberFormat and locale detection.
 * - Granular time formatting and temporal axis auto-detection.
 * - Middle-truncation for category labels ensuring distinctive labels remain visible.
 *
 * @module components/charts/format
 */

import dayjs from 'dayjs';
import { chartFont, measureTextWidth } from './measureText';
import { documentLocale } from './utils';
import type { TimeGrain } from './types';

export type { TimeGrain };

const GRAIN_FORMATS: Record<TimeGrain, string> = {
  minute: 'MMM D, YYYY h:mm A',
  hour: 'MMM D, YYYY h:00 A',
  day: 'MMM D, YYYY',
  week: 'MMM D, YYYY',
  month: 'MMM YYYY',
  quarter: 'MMM YYYY',
  year: 'YYYY',
};

export function formatLabel(name: string): string {
  if (!name) return '';
  return name
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

const ELLIPSIS = '…';

export function truncateMiddle(text: string, maxChars: number): string {
  if (!text || text.length <= maxChars) return text;
  if (maxChars <= 1) return ELLIPSIS;
  const keep = maxChars - 1;
  const head = Math.ceil(keep / 2);
  const tail = keep - head;
  return text.slice(0, head) + ELLIPSIS + (tail ? text.slice(-tail) : '');
}

function charWidthRatio(char: string): number {
  if (char === ' ') return 0.29;
  if (char === '—') return 1;
  if (/[ijltfI|!.,;:'`]/.test(char)) return 0.3;
  if (char === 'r') return 0.38;
  if (/[()[\]]/.test(char)) return 0.37;
  if (/[mMW%@]/.test(char)) return 0.95;
  if (char === 'w') return 0.83;
  if (/[A-Z0-9$&–]/.test(char)) return 0.68;
  if (/[a-z]/.test(char)) return 0.6;
  return 1;
}

export function estimateTextWidth(text: string, fontSize: number): number {
  const measured = measureTextWidth(text, chartFont(fontSize));
  if (measured !== null) return measured;

  let ems = 0;
  for (const char of text) ems += charWidthRatio(char);
  return ems * fontSize;
}

export function truncateMiddleToWidth(
  text: string,
  maxWidth: number,
  fontSize: number,
): string {
  if (!text || estimateTextWidth(text, fontSize) <= maxWidth) return text;
  for (let chars = text.length - 1; chars >= 2; chars--) {
    const candidate = truncateMiddle(text, chars);
    if (estimateTextWidth(candidate, fontSize) <= maxWidth) return candidate;
  }
  return ELLIPSIS;
}

export function formatValue(
  value: number,
  precision?: number,
  shorten = false,
): string {
  if (value === null || value === undefined || isNaN(value)) return '';

  const locale = documentLocale();

  if (shorten) {
    return new Intl.NumberFormat(locale, {
      notation: 'compact',
      maximumFractionDigits: precision ?? 1,
    }).format(value);
  }

  const digits = precision ?? guessPrecision(value);
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatPercent(percent: number): string {
  if (!percent) return '0%';
  if (percent < 1) return '<1%';
  return `${Math.round(percent)}%`;
}

function guessPrecision(value: number): number {
  if (!value || isNaN(value)) return 0;
  const str = value.toString();
  const decimalIndex = str.indexOf('.');
  if (decimalIndex === -1) return 0;
  return Math.min(str.length - decimalIndex - 1, 2);
}

export function formatDate(
  date: string | number | Date,
  grain: TimeGrain = 'day',
  format?: string,
): string {
  if (date === null || date === undefined || date === '') return '';
  const parsed = dayjs(date);
  if (!parsed.isValid()) return String(date);
  return parsed.format(format || GRAIN_FORMATS[grain] || GRAIN_FORMATS.day);
}

const ISO_DATE = /^\d{4}-\d{2}(-\d{2})?([T ]\d{2}:\d{2}(:\d{2})?)?/;

export function toDate(value: unknown): Date | null {
  if (value instanceof Date) return isNaN(value.getTime()) ? null : value;
  if (typeof value !== 'string' || !ISO_DATE.test(value)) return null;
  const parsed = new Date(value);
  return isNaN(parsed.getTime()) ? null : parsed;
}

export function isTemporal(values: unknown[]): boolean {
  const present = values.filter(
    (v) => v !== null && v !== undefined && v !== '',
  );
  return present.length > 0 && present.every((v) => toDate(v) !== null);
}

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const GRAIN_BY_SPACING: [number, TimeGrain][] = [
  [MINUTE, 'minute'],
  [HOUR, 'minute'],
  [DAY, 'hour'],
  [7 * DAY, 'day'],
  [28 * DAY, 'week'],
  [90 * DAY, 'month'],
  [365 * DAY, 'quarter'],
];

export function inferTimeGrain(values: unknown[]): TimeGrain {
  const times = values
    .map(toDate)
    .filter((d): d is Date => d !== null)
    .map((d) => d.getTime())
    .sort((a, b) => a - b);
  if (times.length < 2) return 'day';

  const gaps = times.slice(1).map((time, i) => time - times[i]);
  gaps.sort((a, b) => a - b);
  const median = gaps[Math.floor(gaps.length / 2)];

  const match = GRAIN_BY_SPACING.find(([limit]) => median < limit);
  return match ? match[1] : 'year';
}

export function formatAxisValue(
  value: unknown,
  type: 'category' | 'time' | 'value',
  grain?: TimeGrain,
): string {
  if (type === 'time') return formatDate(value as string | number | Date, grain);
  if (type === 'value') return formatValue(Number(value));
  return value === null || value === undefined ? '' : String(value);
}

const TICK_UNITS = ['year', 'month', 'day', 'hour', 'minute'] as const;
type TickUnit = (typeof TICK_UNITS)[number];

const TICK_UNIT_FORMATS: Record<TickUnit, string> = {
  year: 'YYYY',
  month: 'MMM',
  day: 'D',
  hour: 'HH:mm',
  minute: 'HH:mm',
};

const GRAIN_TICK_UNIT: Record<TimeGrain, TickUnit> = {
  minute: 'minute',
  hour: 'hour',
  day: 'day',
  week: 'day',
  month: 'month',
  quarter: 'month',
  year: 'year',
};

function tickUnit(date: dayjs.Dayjs): TickUnit {
  if (date.minute()) return 'minute';
  if (date.hour()) return 'hour';
  if (date.date() !== 1) return 'day';
  if (date.month()) return 'month';
  return 'year';
}

export function formatTimeAxisLabel(
  value: unknown,
  grain: TimeGrain = 'day',
  level = 0,
): string {
  const date = dayjs(value as string | number | Date);
  if (!date.isValid()) return '';

  const unit = tickUnit(date);
  const finest = GRAIN_TICK_UNIT[grain] ?? 'day';
  if (TICK_UNITS.indexOf(unit) > TICK_UNITS.indexOf(finest)) return '';

  const label = date.format(TICK_UNIT_FORMATS[unit]);
  return level > 0 ? `{primary|${label}}` : label;
}
