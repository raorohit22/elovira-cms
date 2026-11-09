/**
 * @file ScatterChart.tsx
 * @description Enterprise Scatter & Bubble chart component supporting categorical grouping and size scales.
 *
 * @module components/charts/ScatterChart
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScatterChart as ScatterSeries } from 'echarts/charts';
import { GridComponent, MarkLineComponent } from 'echarts/components';
import { LabelLayout } from 'echarts/features';
import { registerChartModules, useChart } from './core/useChart';
import { usePlotKeyboard } from './core/usePlotKeyboard';
import { useTooltipDismiss } from './core/useTooltipDismiss';
import { buildScatterOption, buildScatterSeries } from './scatterOptions';
import { findScatterHit, buildScatterTooltipItems, type ScatterHit } from './scatterHit';
import { pruneHiddenSeries, toggleHiddenSeries } from './hiddenSeries';
import { useChartTokens, useResolvedConfig } from './tokens';
import { chartAriaLabel, documentDir, plotReading } from './utils';
import ChartContainer from './components/ChartContainer';
import ChartLegend from './components/ChartLegend';
import ChartTooltip from './components/ChartTooltip';
import type {
  ChartLegendItem,
  ChartTooltipItem,
  ScatterChartConfig,
  ScatterChartProps,
} from './types';

registerChartModules([ScatterSeries, GridComponent, MarkLineComponent, LabelLayout]);

export const ScatterChart: React.FC<ScatterChartProps> = (props) => {
  const {
    title,
    subtitle,
    loading,
    error,
    actions,
    titleSuffix,
    hiddenSeries: controlledHidden,
    onHiddenSeriesChange,
    onSelect,
    renderLoading,
    renderError,
    renderEmpty,
    renderTooltip,
    format,
    xAxis,
    yAxis,
    showDataLabels,
  } = props;

  const [internalHidden, setInternalHidden] = useState<string[]>([]);
  const hiddenSeries = controlledHidden ?? internalHidden;

  const setHidden = useCallback(
    (next: string[]) => {
      if (onHiddenSeriesChange) onHiddenSeriesChange(next);
      else setInternalHidden(next);
    },
    [onHiddenSeriesChange],
  );

  const plotRef = useRef<HTMLDivElement>(null);
  const dir = props.dir ?? documentDir();
  const formatX = xAxis?.format ?? format;
  const formatY = yAxis?.format ?? format;

  const rawConfig = useMemo<ScatterChartConfig>(
    () => ({
      data: props.data,
      xColumn: props.x,
      yColumn: props.y,
      sizeColumn: props.size,
      splitByColumn: props.splitBy,
      labelColumn: props.label,
      showDataLabels,
      xAxis: xAxis
        ? {
            title: xAxis.title,
            min: xAxis.min,
            max: xAxis.max,
            integer: xAxis.integer,
            echartOptions: xAxis.echartOptions,
          }
        : undefined,
      yAxis: yAxis
        ? {
            title: yAxis.title,
            min: yAxis.min,
            max: yAxis.max,
            integer: yAxis.integer,
            echartOptions: yAxis.echartOptions,
          }
        : undefined,
      referenceLines: props.referenceLines,
      palette: props.palette,
      dir,
      echartOptions: props.echartOptions,
    }),
    [
      dir,
      props.data,
      props.echartOptions,
      props.label,
      props.palette,
      props.referenceLines,
      props.size,
      props.splitBy,
      props.x,
      props.y,
      showDataLabels,
      xAxis,
      yAxis,
    ],
  );

  const config = useResolvedConfig(rawConfig, plotRef);
  const { tokens } = useChartTokens(plotRef);

  const series = useMemo(() => buildScatterSeries(config, tokens), [config, tokens]);
  const isEmpty = series.every((entry) => !entry.points.length);
  const yAxisTitle = yAxis?.title || undefined;

  const { option: builtOption, error: buildError } = useMemo(() => {
    try {
      return {
        option: buildScatterOption(config, {
          tokens,
          hiddenSeries,
          format: { x: formatX, y: formatY },
        }),
        error: null,
      };
    } catch (e: unknown) {
      return { option: undefined, error: e instanceof Error ? e.message : String(e) };
    }
  }, [config, formatX, formatY, hiddenSeries, tokens]);

  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [tooltip, setTooltip] = useState<{
    open: boolean;
    x: number;
    y: number;
    label?: string;
    items: ChartTooltipItem[];
    rows: Record<string, unknown>[];
  }>({ open: false, x: 0, y: 0, items: [], rows: [] });

  const showHit = useCallback(
    (hit: ScatterHit, x: number, y: number) => {
      const { label, items } = buildScatterTooltipItems(hit, {
        xColumn: props.x,
        yColumn: props.y,
        sizeColumn: props.size,
        splitByColumn: props.splitBy,
        format,
        formatX,
        formatY,
      });
      setTooltip({ open: true, x, y, label, items, rows: [hit.point.row] });
    },
    [format, formatX, formatY, props.size, props.splitBy, props.x, props.y],
  );

  const showTooltip = useCallback(
    (p: { seriesName?: string; dataIndex?: number }) => {
      const hit = findScatterHit(series, p.seriesName, p.dataIndex);
      if (!hit) {
        setTooltip((prev) => ({ ...prev, open: false }));
        return;
      }
      showHit(hit, pointer.x, pointer.y);
    },
    [pointer.x, pointer.y, series, showHit],
  );

  const chartEvents = useMemo(
    () => ({
      mouseover: (p: unknown) => showTooltip(p as { seriesName?: string; dataIndex?: number }),
      mouseout: () => setTooltip((prev) => ({ ...prev, open: false })),
      click: (p: unknown) => {
        const hit = findScatterHit(
          series,
          (p as { seriesName?: string })?.seriesName,
          (p as { dataIndex?: number })?.dataIndex,
        );
        if (hit) {
          onSelect?.({
            name: hit.series.name,
            x: hit.point.x,
            y: hit.point.y,
            size: hit.point.size,
            label: hit.point.label,
            row: hit.point.row,
          });
        }
      },
    }),
    [onSelect, series, showTooltip],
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

  const { chart, dispatch } = useChart({
    container: plotRef,
    option: builtOption,
    events: chartEvents,
    onZrEvents,
  });

  const legendItems = useMemo<ChartLegendItem[]>(
    () =>
      series.map((entry) => ({
        name: entry.name,
        label: entry.label,
        color: entry.color,
        hidden: hiddenSeries.includes(entry.name),
      })),
    [hiddenSeries, series],
  );

  const toggleSeries = useCallback(
    (name: string) => {
      const drawn = series.filter((s) => !hiddenSeries.includes(s.name)).map((s) => s.name);
      setHidden(toggleHiddenSeries(hiddenSeries, name, drawn));
    },
    [hiddenSeries, series, setHidden],
  );

  const [hoveredSeries, setHoveredSeries] = useState<string | null>(null);

  useEffect(() => {
    if (hoveredSeries && !hiddenSeries.includes(hoveredSeries)) {
      dispatch({ type: 'highlight', seriesName: hoveredSeries });
    }
  }, [dispatch, hiddenSeries, hoveredSeries]);

  const walk = useMemo(
    () =>
      series
        .filter((entry) => !hiddenSeries.includes(entry.name))
        .flatMap((entry, seriesIndex) =>
          entry.points.map((point, dataIndex) => ({ entry, point, seriesIndex, dataIndex })),
        ),
    [hiddenSeries, series],
  );

  const pointPoint = useCallback(
    (x: number, y: number) => {
      const el = plotRef.current;
      if (!el || !chart) return undefined;
      const rect = el.getBoundingClientRect();
      const chartCoord = chart as unknown as {
        convertToPixel?: (finder: { gridIndex: number }, pt: [number, number]) => number[];
      };
      const at = chartCoord.convertToPixel?.({ gridIndex: 0 }, [x, y]);
      if (!at || at.some((n) => typeof n !== 'number' || Number.isNaN(n))) {
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      }
      return { x: rect.left + at[0], y: rect.top + at[1] };
    },
    [chart],
  );

  const [reading, setReading] = useState('');

  const readPoint = useCallback(
    (index: number) => {
      const hit = walk[index];
      if (!hit) return;
      const at = pointPoint(hit.point.x, hit.point.y);
      dispatch({ type: 'highlight', seriesIndex: hit.seriesIndex, dataIndex: hit.dataIndex });
      showHit({ series: hit.entry, point: hit.point }, at?.x ?? pointer.x, at?.y ?? pointer.y);
      setReading(
        plotReading(
          tooltip.label,
          tooltip.items.map((i) => ({ label: i.label, value: i.formattedValue })),
        ),
      );
    },
    [dispatch, pointPoint, pointer.x, pointer.y, showHit, tooltip.items, tooltip.label, walk],
  );

  const downplayPoint = useCallback(
    (index: number | null) => {
      const hit = index === null ? undefined : walk[index];
      if (hit)
        dispatch({ type: 'downplay', seriesIndex: hit.seriesIndex, dataIndex: hit.dataIndex });
    },
    [dispatch, walk],
  );

  useTooltipDismiss({
    plot: plotRef,
    data: walk,
    close: () => setTooltip((p) => ({ ...p, open: false })),
  });

  const keyboard = usePlotKeyboard({
    marks: walk,
    key: (hit) => `${hit.entry.name} ${hit.point.x} ${hit.point.y}`,
    move: (index, prev) => {
      downplayPoint(prev);
      readPoint(index);
    },
    activate: (index) => {
      const hit = walk[index];
      if (hit) {
        onSelect?.({
          name: hit.entry.name,
          x: hit.point.x,
          y: hit.point.y,
          size: hit.point.size,
          label: hit.point.label,
          row: hit.point.row,
        });
      }
    },
    clear: (prev) => {
      downplayPoint(prev);
      setTooltip((p) => ({ ...p, open: false }));
      setReading('');
    },
  });

  useEffect(() => {
    const names = series.map((s) => s.name);
    const pruned = pruneHiddenSeries(hiddenSeries, names);
    if (pruned.length !== hiddenSeries.length) setHidden(pruned);
  }, [hiddenSeries, series, setHidden]);

  return (
    <ChartContainer
      title={title}
      subtitle={subtitle}
      yAxisTitle={yAxisTitle}
      loading={loading}
      error={error || buildError}
      empty={isEmpty}
      dir={dir}
      actions={actions}
      titleSuffix={titleSuffix}
      renderLoading={renderLoading}
      renderError={renderError}
      renderEmpty={renderEmpty}
      legend={
        legendItems.length > 1 ? (
          <ChartLegend
            items={legendItems}
            onChange={toggleSeries}
            onHighlight={(name) => {
              if (hoveredSeries) dispatch({ type: 'downplay', seriesName: hoveredSeries });
              setHoveredSeries(name);
            }}
            dir={dir}
          />
        ) : undefined
      }
    >
      <div
        ref={plotRef}
        className="h-full w-full rounded-md focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
        dir="ltr"
        role="img"
        aria-label={chartAriaLabel(title, subtitle)}
        {...keyboard.attrs}
      />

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

export default ScatterChart;
