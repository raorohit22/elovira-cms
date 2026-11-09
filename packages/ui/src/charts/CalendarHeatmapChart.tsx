/**
 * @file CalendarHeatmapChart.tsx
 * @description Multi-band GitHub-style Calendar Heatmap chart component.
 *
 * @module components/charts/CalendarHeatmapChart
 */

import React, { useCallback, useMemo, useRef, useState, useEffect } from 'react';
import { HeatmapChart as HeatmapSeries } from 'echarts/charts';
import { CalendarComponent, VisualMapContinuousComponent } from 'echarts/components';
import { registerChartModules, useChart } from './core/useChart';
import { usePlotKeyboard } from './core/usePlotKeyboard';
import { useTooltipDismiss } from './core/useTooltipDismiss';
import {
  buildCalendarHeatmapGrid,
  buildCalendarHeatmapOption,
  layoutCalendar,
} from './calendarHeatmapOptions';
import { formatDate, formatLabel, formatValue } from './format';
import { useChartTokens, useResolvedConfig } from './tokens';
import { chartAriaLabel, documentDir, plotReading } from './utils';
import ChartContainer from './components/ChartContainer';
import ChartScale from './components/ChartScale';
import ChartTooltip from './components/ChartTooltip';
import type {
  CalendarHeatmapChartConfig,
  CalendarHeatmapChartProps,
  CalendarHeatmapDay,
  ChartTooltipItem,
} from './types';

registerChartModules([HeatmapSeries, CalendarComponent, VisualMapContinuousComponent]);

export const CalendarHeatmapChart: React.FC<CalendarHeatmapChartProps> = (props) => {
  const {
    title,
    subtitle,
    loading,
    error,
    actions,
    titleSuffix,
    onSelect,
    renderLoading,
    renderError,
    renderEmpty,
    renderTooltip,
    format,
  } = props;

  const plotRef = useRef<HTMLDivElement>(null);
  const dir = props.dir ?? documentDir();

  const rawConfig = useMemo<CalendarHeatmapChartConfig>(
    () => ({
      data: props.data,
      dateColumn: props.date,
      valueColumn: props.value,
      start: props.start,
      end: props.end,
      weekStart: props.weekStart,
      min: props.min,
      max: props.max,
      palette: props.palette,
      echartOptions: props.echartOptions,
    }),
    [
      props.data,
      props.date,
      props.echartOptions,
      props.end,
      props.max,
      props.min,
      props.palette,
      props.start,
      props.value,
      props.weekStart,
    ],
  );

  const config = useResolvedConfig(rawConfig, plotRef);
  const { tokens } = useChartTokens(plotRef);

  const grid = useMemo(() => {
    try {
      return buildCalendarHeatmapGrid(config, tokens);
    } catch {
      return undefined;
    }
  }, [config, tokens]);

  const cells = useMemo(() => grid?.cells ?? [], [grid]);
  const days = useMemo(() => grid?.days ?? [], [grid]);
  const isEmpty = !grid?.bands.length;
  const [plotSize, setPlotSize] = useState({ width: 0, height: 0 });

  const layout = useMemo(
    () => (grid ? layoutCalendar(grid, config, plotSize) : undefined),
    [config, grid, plotSize],
  );

  const { option: builtOption, error: buildError } = useMemo(() => {
    try {
      return {
        option: buildCalendarHeatmapOption(config, { tokens, ...plotSize }, grid),
        error: null,
      };
    } catch (e: unknown) {
      return { option: undefined, error: e instanceof Error ? e.message : String(e) };
    }
  }, [config, grid, plotSize, tokens]);

  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [tooltip, setTooltip] = useState<{
    open: boolean;
    x: number;
    y: number;
    label?: string;
    items: ChartTooltipItem[];
    rows: Record<string, unknown>[];
  }>({ open: false, x: 0, y: 0, items: [], rows: [] });

  const dayIndexes = useMemo(() => new Map(days.map((d, idx) => [d.date, idx])), [days]);

  const eventDay = useCallback(
    (params: { value?: unknown[] }): CalendarHeatmapDay | undefined => {
      const dateVal = params.value?.[0];
      if (typeof dateVal !== 'string') return undefined;
      const idx = dayIndexes.get(dateVal);
      return idx === undefined ? undefined : days[idx];
    },
    [dayIndexes, days],
  );

  const selectDay = useCallback(
    (day: CalendarHeatmapDay | undefined) => {
      const cell = day?.cell;
      if (cell) onSelect?.({ date: cell.date, value: cell.value, row: cell.row });
    },
    [onSelect],
  );

  const showTooltip = useCallback(
    (day: CalendarHeatmapDay | undefined) => {
      if (!day) {
        setTooltip((prev) => ({ ...prev, open: false }));
        return;
      }
      const { cell } = day;
      const formattedVal = !cell
        ? 'No data'
        : format
          ? format(cell.value)
          : formatValue(cell.value);
      setTooltip({
        open: true,
        x: pointer.x,
        y: pointer.y,
        label: formatDate(day.date, 'day', 'ddd, MMM D, YYYY'),
        items: [
          {
            name: day.date,
            label: formatLabel(props.value),
            color: cell?.color ?? tokens.gridline,
            value: cell?.value ?? '',
            formattedValue: formattedVal,
            kind: 'series',
          },
        ],
        rows: cell ? [cell.row] : [],
      });
    },
    [format, pointer.x, pointer.y, props.value, tokens.gridline],
  );

  const chartEvents = useMemo(
    () => ({
      mouseover: (p: unknown) => showTooltip(eventDay(p as { value?: unknown[] })),
      mouseout: () => setTooltip((prev) => ({ ...prev, open: false })),
      click: (p: unknown) => selectDay(eventDay(p as { value?: unknown[] })),
    }),
    [eventDay, selectDay, showTooltip],
  );

  const onZrEvents = useMemo(
    () => ({
      mousemove: (e: unknown) => {
        const me = e as { event?: MouseEvent };
        setPointer({ x: me.event?.clientX ?? 0, y: me.event?.clientY ?? 0 });
      },
      globalout: () => setTooltip((prev) => ({ ...prev, open: false })),
    }),
    [],
  );

  const { chart, dispatch, width, height } = useChart({
    container: plotRef,
    option: builtOption,
    events: chartEvents,
    onZrEvents,
  });

  useEffect(() => {
    setPlotSize({ width, height });
  }, [width, height]);

  useTooltipDismiss({
    plot: plotRef,
    data: days,
    close: () => setTooltip((prev) => ({ ...prev, open: false })),
  });

  const [reading, setReading] = useState('');

  const dayPoint = useCallback(
    (day: CalendarHeatmapDay) => {
      const el = plotRef.current;
      if (!el || !chart) return undefined;
      const rect = el.getBoundingClientRect();
      const finder = { calendarIndex: day.band };
      const chartFinder = chart as unknown as {
        convertToPixel?: (f: Record<string, number>, dt: string) => number[];
      };
      const at = chartFinder.convertToPixel?.(finder, day.date);
      if (!at || at.some((n) => typeof n !== 'number' || Number.isNaN(n))) {
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      }
      return { x: rect.left + at[0], y: rect.top + at[1] };
    },
    [chart],
  );

  const readDay = useCallback(
    (index: number) => {
      const day = days[index];
      if (!day) return;
      const pt = dayPoint(day);
      if (pt) setPointer({ x: pt.x, y: pt.y });
      dispatch({ type: 'highlight', seriesIndex: day.seriesIndex, dataIndex: day.dataIndex });
      showTooltip(day);
      const cell = day.cell;
      const formatted = !cell ? 'No data' : format ? format(cell.value) : formatValue(cell.value);
      setReading(
        plotReading(formatDate(day.date, 'day', 'ddd, MMM D, YYYY'), [
          { label: formatLabel(props.value), value: formatted },
        ]),
      );
    },
    [dayPoint, days, dispatch, format, props.value, showTooltip],
  );

  const downplayDay = useCallback(
    (index: number | null) => {
      const day = index === null ? undefined : days[index];
      if (day)
        dispatch({ type: 'downplay', seriesIndex: day.seriesIndex, dataIndex: day.dataIndex });
    },
    [days, dispatch],
  );

  const walk = useCallback(
    (count: number, curr: number, goTo: (idx: number) => void) => {
      const next = curr + count;
      if (next >= 0 && next < days.length) goTo(next);
    },
    [days.length],
  );

  const keyboard = usePlotKeyboard({
    marks: days,
    key: (day) => day.date,
    move: (index, prev) => {
      downplayDay(prev);
      readDay(index);
    },
    along: (delta, curr, goTo) => walk(7 * delta, curr, goTo),
    cross: (delta, curr, goTo) => walk(delta, curr, goTo),
    activate: (index) => selectDay(days[index]),
    clear: (prev) => {
      downplayDay(prev);
      setTooltip((p) => ({ ...p, open: false }));
      setReading('');
    },
  });

  const clipped = useMemo(() => {
    const { min = 0, max = 0 } = grid ?? {};
    return {
      belowMin: cells.some((c) => c.value < min),
      aboveMax: cells.some((c) => c.value > max),
    };
  }, [cells, grid]);

  return (
    <ChartContainer
      title={title}
      subtitle={subtitle}
      loading={loading}
      error={error || buildError}
      empty={isEmpty}
      dir={dir}
      actions={actions}
      titleSuffix={titleSuffix}
      renderLoading={renderLoading}
      renderError={renderError}
      renderEmpty={renderEmpty}
    >
      <div className="relative h-full w-full">
        <div
          ref={plotRef}
          className="h-full w-full rounded-md focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
          dir="ltr"
          role="img"
          aria-label={chartAriaLabel(title, subtitle)}
          {...keyboard.attrs}
        />

        {grid && cells.length > 0 && layout && (
          <ChartScale
            className="absolute"
            style={{
              top: `${layout.scaleTop}px`,
              left: `${layout.right}px`,
              transform: `translateX(max(-100%, -${layout.right}px))`,
            }}
            min={grid.min}
            max={grid.max}
            stops={grid.stops}
            format={format}
            belowMin={clipped.belowMin}
            aboveMax={clipped.aboveMax}
            dir={dir}
          />
        )}
      </div>

      <span className="sr-only" role="status">
        {reading}
      </span>

      <ChartTooltip
        open={tooltip.open}
        x={tooltip.x}
        y={tooltip.y}
        label={tooltip.label}
        items={tooltip.items}
        rows={tooltip.rows}
        dir={dir}
      >
        {renderTooltip?.({
          label: tooltip.label,
          items: tooltip.items,
          rows: tooltip.rows,
        })}
      </ChartTooltip>
    </ChartContainer>
  );
};

export default CalendarHeatmapChart;
