/**
 * @file calendarHeatmapDates.ts
 * @description Date manipulation, parsing, and day formatting for Calendar Heatmaps.
 *
 * @module components/charts/calendarHeatmapDates
 */

import dayjs from 'dayjs';
import type { CalendarHeatmapChartConfig, CalendarHeatmapWeekStart } from './types';

export const DAY_MS = 24 * 60 * 60 * 1000;
export const ONE_BAND_MAX_DAYS = 366;

export const FIRST_DAY: Record<CalendarHeatmapWeekStart, number> = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

export const LABELLED_ROWS = [1, 3, 5];

export function monthNames(): string[] {
  return Array.from({ length: 12 }, (_, month) =>
    dayjs(new Date(2024, month, 1)).format('MMM'),
  );
}

export function dayNames(firstDay: number): string[] {
  const names = Array<string>(7).fill('');
  for (const row of LABELLED_ROWS) {
    const weekday = (firstDay + row) % 7;
    names[weekday] = dayjs(new Date(2024, 0, 7 + weekday)).format('ddd');
  }
  return names;
}

export function weekStartDay(config: Pick<CalendarHeatmapChartConfig, 'weekStart'>): number {
  if (config.weekStart) return FIRST_DAY[config.weekStart];
  return FIRST_DAY.sunday;
}

const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})/;

export function calendarDay(value: unknown): string | null {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return dayKey(value.getFullYear(), value.getMonth() + 1, value.getDate());
  }
  if (typeof value !== 'string') return null;
  const match = ISO_DAY.exec(value);
  if (!match) return null;
  const [, year, month, day] = match.map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (parsed.getUTCMonth() !== month - 1) return null;
  return toKey(parsed.getTime());
}

export function dayKey(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function toTime(key: string): number {
  const [year, month, day] = key.split('-').map(Number);
  return Date.UTC(year, month - 1, day);
}

export function toKey(time: number): string {
  const date = new Date(time);
  return dayKey(
    date.getUTCFullYear(),
    date.getUTCMonth() + 1,
    date.getUTCDate(),
  );
}

export function addDays(key: string, days: number): string {
  return toKey(toTime(key) + days * DAY_MS);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((toTime(to) - toTime(from)) / DAY_MS);
}

export function monthStart(key: string, months = 0): string {
  const [year, month] = key.split('-').map(Number);
  const index = year * 12 + month - 1 + months;
  const targetYear = Math.floor(index / 12);
  const targetMonth = (index % 12) + 1;
  return dayKey(targetYear, targetMonth, 1);
}

export function monthEnd(key: string, months = 0): string {
  return addDays(monthStart(key, months + 1), -1);
}
