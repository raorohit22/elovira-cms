/**
 * @file calendarHeatmapGrid.ts
 * @description Calendar date math, band splitting, week rows, and cell grid resolution.
 *
 * @module components/charts/calendarHeatmapGrid
 */

import {
  AXIS_LABEL_FONT_SIZE,
  AXIS_LABEL_MARGIN,
  CATEGORY_LABEL_GAP,
  toNumber,
} from './axisChartCommon';
import { estimateTextWidth } from './format';
import { interpolateRamp } from './colorMath';
import {
  HEATMAP_RAMP_SAMPLES,
  heatmapRampStops,
  rampColor,
  resolveScale,
} from './heatmapMatrix';
import type { ChartTokens } from './tokens';
import type {
  CalendarHeatmapBand,
  CalendarHeatmapCell,
  CalendarHeatmapChartConfig,
  CalendarHeatmapDay,
  CalendarHeatmapGrid,
} from './types';

export const RAMP_FLOOR = 0.15;
export const MAX_CELL_SIZE = 20;
export const DEFAULT_CELL_SIZE = 12;
export const MONTH_LABEL_ROW = AXIS_LABEL_FONT_SIZE + AXIS_LABEL_MARGIN;
export const BAND_GAP = 12;
export const PLOT_RIGHT_PAD = 4;
export const SCALE_ROW = 24;
export const SCALE_GAP = 8;

export * from './calendarHeatmapDates';
import {
  calendarDay,
  addDays,
  daysBetween,
  monthStart,
  monthEnd,
  toTime,
  weekStartDay,
  dayNames,
  monthNames,
  ONE_BAND_MAX_DAYS,
} from './calendarHeatmapDates';

function configDay(value: string | Date | undefined, name: string): string | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const day = calendarDay(value);
  if (!day) throw new Error(`${name} is not a date: ${String(value)}`);
  return day;
}

export function resolveRange(
  config: CalendarHeatmapChartConfig,
  days: string[],
): { start: string; end: string } | undefined {
  const start = configDay(config.start, 'start');
  const end = configDay(config.end, 'end');
  if (start && end) {
    if (start > end) {
      throw new Error(`start (${start}) is after end (${end})`);
    }
    return { start, end };
  }

  const inside = days.filter(
    (day) => (!start || day >= start) && (!end || day <= end),
  );
  if (!inside.length) return undefined;
  return {
    start: start ?? monthStart(inside[0]),
    end: end ?? monthEnd(inside[inside.length - 1]),
  };
}

export function bandRanges(start: string, end: string) {
  if (daysBetween(start, end) < ONE_BAND_MAX_DAYS) {
    return [{ start, end, span: [start, end] as [string, string] }];
  }
  const ranges: Array<{ start: string; end: string; span: [string, string] }> = [];
  for (
    let first = monthStart(start);
    first <= end;
    first = monthStart(first, 12)
  ) {
    const last = addDays(monthStart(first, 12), -1);
    ranges.push({
      start: first < start ? start : first,
      end: last > end ? end : last,
      span: [first, last] as [string, string],
    });
  }
  return ranges;
}

export function bandLabel([first, last]: [string, string]): string {
  const [from, to] = [first.slice(0, 4), last.slice(0, 4)];
  return from === to ? from : `${from}–${to.slice(2)}`;
}

export function bandMonths(band: CalendarHeatmapBand): string[] {
  const months: string[] = [];
  for (
    let first = monthStart(band.start);
    first <= band.end;
    first = monthStart(first, 1)
  ) {
    months.push(first.slice(0, 7));
  }
  return months;
}

export function weekRow(day: string, firstDay: number): number {
  return (new Date(toTime(day)).getUTCDay() - firstDay + 7) % 7;
}

export function weekCount(start: string, end: string, firstDay: number): number {
  return Math.ceil((weekRow(start, firstDay) + daysBetween(start, end) + 1) / 7);
}

export function dataRamp(config: CalendarHeatmapChartConfig, tokens: ChartTokens): string[] {
  const stops = heatmapRampStops(config, tokens);
  if (config.palette === 'diverging') return stops;
  try {
    return Array.from({ length: HEATMAP_RAMP_SAMPLES }, (_, i) =>
      interpolateRamp(
        stops,
        RAMP_FLOOR + ((1 - RAMP_FLOOR) * i) / (HEATMAP_RAMP_SAMPLES - 1),
      ),
    );
  } catch {
    return stops;
  }
}

export function buildCalendarHeatmapGrid(
  config: CalendarHeatmapChartConfig,
  tokens: ChartTokens,
): CalendarHeatmapGrid {
  const firstDay = weekStartDay(config);
  const placed = new Map<string, { value: number; row: Record<string, unknown> }>();

  for (const row of (config.data ?? []) as Record<string, unknown>[]) {
    const date = calendarDay(row[config.dateColumn]);
    const value = toNumber(row[config.valueColumn]);
    if (date === null || value === null) continue;
    placed.set(date, { value, row });
  }

  const range = resolveRange(config, [...placed.keys()].sort());
  const inRange = [...placed.entries()]
    .filter(([date]) => range && date >= range.start && date <= range.end)
    .sort(([a], [b]) => (a < b ? -1 : 1));

  const { min, max } = resolveScale(
    config,
    inRange.map(([, day]) => day),
  );
  const stops = dataRamp(config, tokens);
  const span = max - min;

  const ranges = range ? bandRanges(range.start, range.end) : [];
  const bands: CalendarHeatmapBand[] = [];
  const cells: CalendarHeatmapCell[] = [];
  const days: CalendarHeatmapDay[] = [];

  ranges.forEach(({ start, end, span: bandSpan }, band) => {
    const entry: CalendarHeatmapBand = {
      start,
      end,
      span: bandSpan,
      weeks: weekCount(bandSpan[0], bandSpan[1], firstDay),
      cells: [],
    };
    bands.push(entry);
    let empty = 0;
    for (let date = start; date <= end; date = addDays(date, 1)) {
      const day = placed.get(date);
      if (!day) {
        days.push({
          date,
          band,
          seriesIndex: ranges.length + band,
          dataIndex: empty++,
        });
        continue;
      }
      const cell: CalendarHeatmapCell = {
        date,
        value: day.value,
        row: day.row,
        color: rampColor(stops, span > 0 ? (day.value - min) / span : 1),
      };
      days.push({
        date,
        band,
        cell,
        seriesIndex: band,
        dataIndex: entry.cells.length,
      });
      entry.cells.push(cell);
      cells.push(cell);
    }
  });

  return { bands, cells, days, min, max, stops };
}

export function layoutCalendar(
  grid: CalendarHeatmapGrid,
  config: Pick<CalendarHeatmapChartConfig, 'weekStart'>,
  { width = 0, height = 0 }: { width?: number; height?: number },
) {
  const count = grid.bands.length;
  const weeks = Math.max(...grid.bands.map((band) => band.weeks));
  const chrome = count * MONTH_LABEL_ROW + (count - 1) * BAND_GAP + SCALE_ROW;
  const firstDay = weekStartDay(config);

  const dayLabelWidth = Math.max(
    ...dayNames(firstDay).map((name) =>
      estimateTextWidth(name, AXIS_LABEL_FONT_SIZE),
    ),
  );
  let dayGutter = Math.ceil(dayLabelWidth) + AXIS_LABEL_MARGIN;
  const yearGutter = count > 1 ? AXIS_LABEL_FONT_SIZE + AXIS_LABEL_MARGIN : 0;
  let totalGutter = dayGutter + yearGutter;

  function fit(gutter: number) {
    const fits = [MAX_CELL_SIZE];
    if (width > 0) fits.push((width - gutter - PLOT_RIGHT_PAD) / weeks);
    if (height > 0) fits.push((height - chrome) / (7 * count));
    return fits.length === 1
      ? DEFAULT_CELL_SIZE
      : Math.max(1, Math.floor(Math.min(...fits)));
  }

  let cellSize = fit(totalGutter);
  if (cellSize < AXIS_LABEL_FONT_SIZE) {
    totalGutter -= dayGutter;
    dayGutter = 0;
    cellSize = fit(totalGutter);
  }

  const bandHeight = MONTH_LABEL_ROW + 7 * cellSize + BAND_GAP;
  return {
    cellSize,
    left: totalGutter,
    dayGutter,
    tops: grid.bands.map((_, index) => MONTH_LABEL_ROW + index * bandHeight),
    right: totalGutter + weeks * cellSize,
    scaleTop: count * bandHeight - BAND_GAP + SCALE_GAP,
  };
}

export function bandMonthLabels(
  band: CalendarHeatmapBand,
  firstDay: number,
  cellSize: number,
): string[] {
  const [spanStart] = band.span;
  const names = monthNames();
  const shown: string[] = [];
  let free = -Infinity;
  for (const month of bandMonths(band)) {
    const first = `${month}-01` < spanStart ? spanStart : `${month}-01`;
    const top = addDays(first, (7 - weekRow(first, firstDay)) % 7);
    const column = Math.floor(
      (weekRow(spanStart, firstDay) + daysBetween(spanStart, top)) / 7,
    );
    const x = column * cellSize;
    if (x < free) continue;
    shown.push(month);
    const name = names[Number(month.slice(5)) - 1];
    free =
      x + estimateTextWidth(name, AXIS_LABEL_FONT_SIZE) + CATEGORY_LABEL_GAP;
  }
  return shown;
}
