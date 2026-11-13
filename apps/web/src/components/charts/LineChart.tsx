/**
 * @file LineChart.tsx
 * @description Enterprise Line Chart component powered by Apache ECharts & React.
 *
 * @module components/charts/LineChart
 */

import React, { useMemo } from 'react';
import { BarChart as BarSeries, LineChart as LineSeries } from 'echarts/charts';
import {
  GridComponent,
  MarkLineComponent,
  TooltipComponent,
} from 'echarts/components';
import { LabelLayout } from 'echarts/features';
import { registerChartModules } from './core/useChart';
import { useAxisChart } from './core/useAxisChart';
import { buildAxisChartOption } from './axisChartOptions';
import { normalizeAxisChartProps } from './seriesData';
import { chartAriaLabel } from './utils';
import ChartContainer from './components/ChartContainer';
import ChartLegend from './components/ChartLegend';
import ChartTooltip from './components/ChartTooltip';
import type {
  AxisChartConfig,
  LineChartProps,
} from './types';

registerChartModules([
  BarSeries,
  LineSeries,
  GridComponent,
  MarkLineComponent,
  TooltipComponent,
  LabelLayout,
]);

export const LineChart: React.FC<LineChartProps> = (props) => {
  const {
    title,
    subtitle,
    loading,
    error,
    actions,
    titleSuffix,
    hiddenSeries,
    onHiddenSeriesChange,
    onSelect,
    renderLoading,
    renderError,
    renderEmpty,
    renderTooltip,
  } = props;

  const normalized = useMemo(() => normalizeAxisChartProps(props), [props]);
  const config = useMemo<AxisChartConfig>(
    () => ({
      ...normalized.config,
      type: 'line',
    }),
    [normalized.config],
  );

  const {
    plotRef,
    dir,
    isEmpty,
    yAxisTitle,
    y2AxisTitle,
    axisTitlePlacement,
    renderError: hookError,
    tooltip,
    legendItems,
    toggleSeries,
    plotAttrs,
    reading,
  } = useAxisChart({
    config,
    format: normalized.format,
    buildOption: buildAxisChartOption,
    tooltipColumns: normalized.tooltipColumns,
    hiddenSeries,
    onHiddenSeriesChange,
    onSelect,
  });

  return (
    <ChartContainer
      title={title}
      subtitle={subtitle}
      yAxisTitle={yAxisTitle}
      y2AxisTitle={y2AxisTitle}
      axisTitlePlacement={axisTitlePlacement}
      loading={loading}
      error={error || hookError}
      empty={isEmpty}
      dir={dir}
      actions={actions}
      titleSuffix={titleSuffix}
      renderLoading={renderLoading}
      renderError={renderError}
      renderEmpty={renderEmpty}
      legend={
        legendItems.length > 1 ? (
          <ChartLegend items={legendItems} onChange={toggleSeries} dir={dir} />
        ) : undefined
      }
    >
      <div
        ref={plotRef}
        className="h-full w-full rounded-md focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
        dir="ltr"
        role="img"
        aria-label={chartAriaLabel(title, subtitle)}
        {...plotAttrs}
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

export default LineChart;
