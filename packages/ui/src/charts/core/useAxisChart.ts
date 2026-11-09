/**
 * @file useAxisChart.ts
 * @description Master Cartesian chart orchestration hook for Bar, Line, and Area charts.
 *
 * @module components/charts/core/useAxisChart
 */

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import type { EChartsCoreOption } from 'echarts/core';
import { fitAxisLabels } from './dataLabelFit';
import { useChart } from './useChart';
import { useTooltipDismiss } from './useTooltipDismiss';
import { findHoveredIndex, useAxisChartTooltip } from './useAxisChartTooltip';
import { useAxisChartKeyboard } from './useAxisChartKeyboard';
import type { AxisChartOptionContext } from '../axisChartCommon';
import {
  hasSecondaryValueAxis,
  plotRows,
  resolveSeriesColors,
  resolveXAxis,
  toNumber,
} from '../axisChartCommon';
import { applyAxisFormatters, seriesFormatter } from '../axisFormat';
import { pruneHiddenSeries, toggleHiddenSeries } from '../hiddenSeries';
import { buildTooltipItems } from '../tooltipItems';
import {
  seriesLabel,
  seriesWeights,
  type AxisChartFormatters,
  type ResolvedTooltipColumn,
} from '../seriesData';
import { formatAxisValue, formatValue } from '../format';
import { useChartTokens, useResolvedConfig } from '../tokens';
import { documentDir } from '../utils';
import type {
  AxisChartConfig,
  AxisChartSeriesConfig,
  ChartDatapointEvent,
  ChartLegendItem,
  AxisTitlePlacement,
} from '../types';

export interface UseAxisChartArgs<C extends AxisChartConfig> {
  config: C;
  buildOption: (config: C, context: AxisChartOptionContext) => EChartsCoreOption;
  format?: AxisChartFormatters;
  horizontal?: boolean;
  hiddenSeries?: string[];
  onHiddenSeriesChange?: (series: string[]) => void;
  stackShares?: Map<string, (number | null)[]>;
  tooltipColumns?: ResolvedTooltipColumn[];
  onSelect?: (event: ChartDatapointEvent) => void;
}

export function useAxisChart<C extends AxisChartConfig>({
  config: rawConfig,
  buildOption,
  format = {},
  horizontal = false,
  hiddenSeries: controlledHidden,
  onHiddenSeriesChange,
  stackShares,
  tooltipColumns = [],
  onSelect,
}: UseAxisChartArgs<C>) {
  const plotRef = useRef<HTMLDivElement>(null);
  const [internalHidden, setInternalHidden] = useState<string[]>([]);
  const hiddenSeries = controlledHidden ?? internalHidden;

  const setHidden = useCallback(
    (next: string[]) => {
      if (onHiddenSeriesChange) onHiddenSeriesChange(next);
      else setInternalHidden(next);
    },
    [onHiddenSeriesChange],
  );

  const config = useResolvedConfig(rawConfig, plotRef as RefObject<HTMLElement | null>);
  const dir = config.dir ?? documentDir();
  const xAxis = useMemo(() => resolveXAxis(config, horizontal), [config, horizontal]);
  const rows = useMemo(() => plotRows(config, xAxis.type, true), [config, xAxis.type]);
  const visibleSeries = useMemo(
    () => config.series.filter((s) => !hiddenSeries.includes(s.name)),
    [config.series, hiddenSeries],
  );

  const isEmpty =
    !visibleSeries.length ||
    !rows.some((row) => visibleSeries.some((s) => toNumber(row[s.name]) !== null));

  const axisTitlePlacement: AxisTitlePlacement = horizontal ? 'bottom' : 'top';
  const yAxisTitle = config.yAxis?.title || undefined;
  const y2AxisTitle =
    config.y2Axis?.title && hasSecondaryValueAxis(config, horizontal)
      ? config.y2Axis.title
      : undefined;

  const { tokens } = useChartTokens(plotRef as RefObject<HTMLElement | null>);
  const seriesColors = useMemo(() => resolveSeriesColors(config, tokens), [config, tokens]);
  const { tooltip, setTooltip, closeTooltip, tooltipRef } = useAxisChartTooltip();
  const [plotWidthState, setPlotWidthState] = useState<number | undefined>();

  const { option: builtOption, error: renderError } = useMemo(() => {
    try {
      return {
        option: buildOption(applyAxisFormatters({ ...config, dir }, format), {
          tokens,
          hiddenSeries,
          width: plotWidthState,
          format,
        }),
        error: null,
      };
    } catch (e: unknown) {
      return { option: undefined, error: e instanceof Error ? e.message : String(e) };
    }
  }, [buildOption, config, dir, format, hiddenSeries, plotWidthState, tokens]);

  const raisedForRef = useRef<unknown>(undefined);
  const chartInstanceRef = useRef<ReturnType<typeof useChart>['chart']>(null);

  const select = useCallback(
    (name: string | undefined, row: Record<string, unknown> | undefined) => {
      if (!name || !row) return;
      const value = toNumber(row[name]);
      if (value === null) return;
      onSelect?.({ name, value, row });
    },
    [onSelect],
  );

  const formatSeriesValue = useCallback(
    (series: AxisChartSeriesConfig, value: number) => {
      const formatter = seriesFormatter(series, format, horizontal);
      return formatter ? formatter(value) : formatValue(value);
    },
    [format, horizontal],
  );

  const showIndex = useCallback(
    (idx: number, clientX?: number, clientY?: number) => {
      const row = rows[idx];
      if (!row) {
        closeTooltip();
        return;
      }
      const items = buildTooltipItems({
        row,
        index: idx,
        series: config.series,
        hiddenSeries,
        colors: seriesColors,
        formatSeries: formatSeriesValue,
        shares: stackShares,
        tooltipColumns,
      });

      if (!items.some((item) => item.kind === 'series')) {
        closeTooltip();
        return;
      }

      const category = row[config.xAxis.key];
      const label = format.x
        ? format.x(category)
        : formatAxisValue(category, xAxis.type, xAxis.timeGrain);

      setTooltip({
        open: true,
        x: clientX ?? tooltipRef.current.x,
        y: clientY ?? tooltipRef.current.y,
        label,
        items,
        rows: [row],
      });
    },
    [
      closeTooltip,
      config.series,
      config.xAxis.key,
      format,
      formatSeriesValue,
      hiddenSeries,
      rows,
      seriesColors,
      setTooltip,
      stackShares,
      tooltipColumns,
      tooltipRef,
      xAxis.timeGrain,
      xAxis.type,
    ],
  );

  const chartEvents = useMemo(
    () => ({
      click: (params: unknown) => {
        const p = params as { seriesName?: string; dataIndex: number };
        select(p.seriesName, rows[p.dataIndex]);
      },
      updated: () =>
        fitAxisLabels({
          instance: chartInstanceRef.current,
          builtOption,
          horizontal,
          dir,
          raisedForRef,
        }),
    }),
    [builtOption, dir, horizontal, rows, select],
  );

  const onZrEvents = useMemo(
    () => ({
      mousemove: (e: unknown) => {
        const me = e as { offsetX: number; offsetY: number; event?: MouseEvent };
        const idx = findHoveredIndex({
          chart: chartInstanceRef.current ?? undefined,
          horizontal,
          xAxisType: xAxis.type,
          xAxisKey: config.xAxis.key,
          rows,
          offsetX: me.offsetX,
          offsetY: me.offsetY,
        });
        if (idx === null) closeTooltip();
        else showIndex(idx, me.event?.clientX, me.event?.clientY);
      },
      globalout: () => closeTooltip(),
    }),
    [closeTooltip, config.xAxis.key, horizontal, rows, showIndex, xAxis.type],
  );

  const { chart, width: measuredWidth } = useChart({
    container: plotRef,
    option: builtOption,
    events: chartEvents,
    onZrEvents,
  });

  useEffect(() => {
    chartInstanceRef.current = chart;
  }, [chart]);
  useEffect(() => {
    if (measuredWidth) setPlotWidthState(measuredWidth);
  }, [measuredWidth]);

  useTooltipDismiss({ plot: plotRef, data: rows, close: closeTooltip });

  const weights = useMemo(
    () =>
      seriesWeights(
        rows,
        config.series.map((s) => s.name),
      ),
    [config.series, rows],
  );

  const legendItems = useMemo<ChartLegendItem[]>(
    () =>
      config.series.map((series) => ({
        name: series.name,
        label: seriesLabel(series),
        color: seriesColors[series.name],
        hidden: hiddenSeries.includes(series.name),
        weight: weights[series.name],
      })),
    [config.series, hiddenSeries, seriesColors, weights],
  );

  const toggleSeries = useCallback(
    (name: string) => {
      const next = toggleHiddenSeries(
        hiddenSeries,
        name,
        visibleSeries.map((s) => s.name),
      );
      setHidden(next);
    },
    [hiddenSeries, setHidden, visibleSeries],
  );

  const { reading, plotAttrs } = useAxisChartKeyboard({
    rows,
    xAxisKey: config.xAxis.key,
    visibleSeries,
    showIndex,
    select,
    closeTooltip,
    getTooltipState: () => ({
      label: tooltipRef.current.label,
      items: tooltipRef.current.items,
    }),
  });

  useEffect(() => {
    const validNames = config.series.map((s) => s.name);
    const pruned = pruneHiddenSeries(hiddenSeries, validNames);
    if (pruned.length !== hiddenSeries.length) setHidden(pruned);
  }, [config.series, hiddenSeries, setHidden]);

  return {
    plotRef,
    chart,
    dir,
    isEmpty,
    yAxisTitle,
    y2AxisTitle,
    axisTitlePlacement,
    renderError,
    tooltip,
    legendItems,
    toggleSeries,
    plotAttrs,
    reading,
  };
}
