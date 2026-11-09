/**
 * @file HeatmapChart.tsx
 * @description Enterprise 2D Heatmap chart component with continuous color ramps.
 *
 * @module components/charts/HeatmapChart
 */

import React, { useCallback, useMemo, useRef } from 'react';
import { HeatmapChart as HeatmapSeries } from 'echarts/charts';
import { GridComponent, VisualMapContinuousComponent } from 'echarts/components';
import { LabelLayout } from 'echarts/features';
import { registerChartModules, useChart } from './core/useChart';
import { buildHeatmapMatrix, buildHeatmapOption } from './heatmapOptions';
import { useChartTokens, useResolvedConfig } from './tokens';
import { chartAriaLabel, documentDir } from './utils';
import ChartContainer from './components/ChartContainer';
import ChartScale from './components/ChartScale';
import ChartTooltip from './components/ChartTooltip';
import { useHeatmapInteraction } from './useHeatmapInteraction';
import type { HeatmapChartConfig, HeatmapChartProps } from './types';

// Register continuous visual map and label layout
registerChartModules([HeatmapSeries, GridComponent, VisualMapContinuousComponent, LabelLayout]);

export const HeatmapChart: React.FC<HeatmapChartProps> = (props) => {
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
    xAxis,
    yAxis,
    showDataLabels,
  } = props;

  const plotRef = useRef<HTMLDivElement>(null);
  const chartInstanceRef = useRef<ReturnType<typeof useChart>['chart']>(null);
  const dir = props.dir ?? documentDir();

  const rawConfig = useMemo<HeatmapChartConfig>(
    () => ({
      data: props.data,
      xColumn: props.x,
      yColumn: props.y,
      valueColumn: props.value,
      min: props.min,
      max: props.max,
      showDataLabels,
      palette: props.palette,
      dir,
      echartOptions: props.echartOptions,
    }),
    [
      dir,
      props.data,
      props.echartOptions,
      props.max,
      props.min,
      props.palette,
      props.value,
      props.x,
      props.y,
      showDataLabels,
    ],
  );

  const config = useResolvedConfig(rawConfig, plotRef);
  const { tokens } = useChartTokens(plotRef);

  const matrix = useMemo(() => buildHeatmapMatrix(config, tokens), [config, tokens]);
  const isEmpty = matrix.cells.length === 0;

  const { option: builtOption, error: buildError } = useMemo(() => {
    try {
      return {
        option: buildHeatmapOption(config, {
          tokens,
          format,
          xFormat: xAxis?.format,
          yFormat: yAxis?.format,
        }),
        error: null,
      };
    } catch (e: unknown) {
      return { option: undefined, error: e instanceof Error ? e.message : String(e) };
    }
  }, [config, format, tokens, xAxis?.format, yAxis?.format]);

  const dispatchAction = useCallback((action: Record<string, unknown>) => {
    chartInstanceRef.current?.dispatchAction(
      action as Parameters<NonNullable<typeof chartInstanceRef.current>['dispatchAction']>[0],
    );
  }, []);

  const { tooltip, reading, xLabelRowHeight, measureXLabelRow, chartEvents, onZrEvents, keyboard } =
    useHeatmapInteraction({
      plotRef,
      matrix,
      valueColumn: props.value,
      format,
      xAxis,
      yAxis,
      onSelect,
      getChart: () => chartInstanceRef.current ?? undefined,
      dispatch: dispatchAction,
    });

  const { chart } = useChart({
    container: plotRef,
    option: builtOption,
    events: chartEvents,
    onZrEvents,
  });

  React.useEffect(() => {
    chartInstanceRef.current = chart;
    if (chart) measureXLabelRow(chart);
  }, [chart, measureXLabelRow]);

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
      <div className="flex h-full w-full">
        <div
          ref={plotRef}
          className="min-w-0 flex-1 rounded-md focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
          dir="ltr"
          role="img"
          aria-label={chartAriaLabel(title, subtitle)}
          {...keyboard.attrs}
        />

        <ChartScale
          className="ms-2 shrink-0"
          vertical
          min={matrix.min}
          max={matrix.max}
          stops={matrix.stops}
          format={format}
          labelRowHeight={xLabelRowHeight}
        />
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

export default HeatmapChart;
