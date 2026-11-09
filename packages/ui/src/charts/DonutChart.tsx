/**
 * @file DonutChart.tsx
 * @description Enterprise Donut and Semi-Donut chart component with central KPIs.
 *
 * @module components/charts/DonutChart
 */

import React, { useCallback, useMemo, useRef, useState, useEffect } from 'react';
import { PieChart as PieSeries } from 'echarts/charts';
import { registerChartModules, useChart } from './core/useChart';
import { pruneHiddenSeries, toggleHiddenSeries } from './hiddenSeries';
import { buildDonutChartOption } from './donutChartOptions';
import { formatValue } from './format';
import { buildSlices, drawnSlices, sliceLegendItems } from './slices';
import { useChartTokens, useResolvedConfig } from './tokens';
import { chartAriaLabel, documentDir } from './utils';
import ChartContainer from './components/ChartContainer';
import ChartLegend from './components/ChartLegend';
import ChartTooltip from './components/ChartTooltip';
import DonutCenter from './components/DonutCenter';
import { resolveDonutCenterData } from './donutData';
import { useDonutInteraction } from './useDonutInteraction';
import type { DonutChartConfig, DonutChartProps } from './types';

registerChartModules([PieSeries]);

export const DonutChart: React.FC<DonutChartProps> = (props) => {
  const {
    title,
    subtitle,
    loading,
    error,
    actions,
    titleSuffix,
    hiddenSlices: controlledHidden,
    onHiddenSlicesChange,
    onSelect,
    renderLoading,
    renderError,
    renderEmpty,
    renderCenter,
    renderTooltip,
    showDataLabels,
    variant,
  } = props;

  const [internalHidden, setInternalHidden] = useState<string[]>([]);
  const hiddenSlices = controlledHidden ?? internalHidden;

  const setHidden = useCallback(
    (next: string[]) => {
      if (onHiddenSlicesChange) onHiddenSlicesChange(next);
      else setInternalHidden(next);
    },
    [onHiddenSlicesChange],
  );

  const plotRef = useRef<HTMLDivElement>(null);
  const dir = props.dir ?? documentDir();
  const isHalf = variant === 'half';

  const rawConfig = useMemo<DonutChartConfig>(
    () => ({
      data: props.data,
      categoryColumn: props.category,
      valueColumn: props.value,
      maxSlices: props.maxSlices,
      order: props.order,
      showDataLabels,
      centerLabel: props.centerLabel,
      variant,
      palette: props.palette,
      colors: props.colors,
      dir,
      echartOptions: props.echartOptions,
    }),
    [
      dir,
      props.category,
      props.centerLabel,
      props.colors,
      props.data,
      props.echartOptions,
      props.maxSlices,
      props.order,
      props.palette,
      props.value,
      showDataLabels,
      variant,
    ],
  );

  const config = useResolvedConfig(rawConfig, plotRef);
  const { tokens } = useChartTokens(plotRef);

  const slices = useMemo(
    () => buildSlices(config, { tokens, hiddenSlices }),
    [config, hiddenSlices, tokens],
  );
  const visibleSlices = useMemo(() => slices.filter((s) => !s.hidden), [slices]);
  const isEmpty = visibleSlices.length === 0;

  const sliceByName = useMemo(() => new Map(slices.map((slice) => [slice.name, slice])), [slices]);

  const { option: builtOption, error: buildError } = useMemo(() => {
    try {
      return { option: buildDonutChartOption(config, { tokens, hiddenSlices }), error: null };
    } catch (e: unknown) {
      return { option: undefined, error: e instanceof Error ? e.message : String(e) };
    }
  }, [config, hiddenSlices, tokens]);

  const formatMeasure = useCallback(
    (val: number) => (props.format ? props.format(val) : formatValue(val)),
    [props.format],
  );

  const { hovered, setHovered, reading, tooltip, chartEvents, onZrEvents, keyboard } =
    useDonutInteraction({
      plotRef,
      sliceByName,
      visibleSlices,
      formatMeasure,
      onSelect,
    });

  const { dispatch } = useChart({
    container: plotRef,
    option: builtOption,
    events: chartEvents,
    onZrEvents,
  });

  useEffect(() => {
    if (hovered && !hiddenSlices.includes(hovered)) {
      dispatch({ type: 'highlight', seriesIndex: 0, name: hovered });
    }
  }, [dispatch, hiddenSlices, hovered]);

  const legendItems = useMemo(
    () => sliceLegendItems(slices, formatMeasure),
    [formatMeasure, slices],
  );

  const toggleSlice = useCallback(
    (name: string) => {
      const next = toggleHiddenSeries(
        hiddenSlices,
        name,
        drawnSlices(slices).map((s) => s.name),
      );
      setHidden(next);
    },
    [hiddenSlices, setHidden, slices],
  );

  const visibleTotal = useMemo(
    () => visibleSlices.reduce((sum, slice) => sum + slice.value, 0),
    [visibleSlices],
  );

  const centerData = useMemo(
    () =>
      resolveDonutCenterData(hovered, sliceByName, visibleTotal, {
        centerLabel: props.centerLabel,
        valueColumn: props.value,
        format: props.format,
      }),
    [hovered, props.centerLabel, props.format, props.value, sliceByName, visibleTotal],
  );

  useEffect(() => {
    const names = slices.map((s) => s.name);
    const pruned = pruneHiddenSeries(hiddenSlices, names);
    if (pruned.length !== hiddenSlices.length) setHidden(pruned);
  }, [hiddenSlices, setHidden, slices]);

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
      legend={
        legendItems.length > 0 ? (
          <ChartLegend
            items={legendItems}
            onChange={toggleSlice}
            onHighlight={(name) => setHovered(name)}
            dir={dir}
          />
        ) : undefined
      }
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

        <span className="sr-only" role="status">
          {reading}
        </span>

        {/* Center Readout Overlay */}
        {!showDataLabels && (
          <DonutCenter
            centerData={centerData}
            isHalf={isHalf}
            dir={dir}
            renderCenter={renderCenter}
          />
        )}
      </div>

      <ChartTooltip
        open={tooltip.open}
        x={tooltip.x}
        y={tooltip.y}
        items={tooltip.items}
        rows={tooltip.rows}
        dir={dir}
      >
        {renderTooltip?.({
          items: tooltip.items,
          rows: tooltip.rows,
        })}
      </ChartTooltip>
    </ChartContainer>
  );
};

export default DonutChart;
