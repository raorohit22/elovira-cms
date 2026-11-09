/**
 * @file PercentageBarChart.tsx
 * @description HTML/SVG percentage bar breakdown chart with interactive segments.
 *
 * @module components/charts/PercentageBarChart
 */

import React, { useCallback, useMemo, useRef, useState, useEffect } from 'react';
import { BLUR_OPACITY } from './axisChartConstants';
import { formatPercent, formatValue } from './format';
import { pruneHiddenSeries, toggleHiddenSeries } from './hiddenSeries';
import { useTooltipDismiss } from './core/useTooltipDismiss';
import {
  buildSlices,
  drawnSlices,
  sliceEvent,
  sliceLegendItems,
  sliceTooltipItem,
} from './slices';
import { useChartTokens } from './tokens';
import { chartAriaLabel, documentDir } from './utils';
import ChartContainer from './components/ChartContainer';
import ChartLegend from './components/ChartLegend';
import ChartTooltip from './components/ChartTooltip';
import type {
  ChartTooltipItem,
  DonutSlice,
  PercentageBarChartProps,
} from './types';

export const PercentageBarChart: React.FC<PercentageBarChartProps> = (props) => {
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
    renderTooltip,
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

  const rootRef = useRef<HTMLDivElement>(null);
  const dir = props.dir ?? documentDir();
  const { tokens } = useChartTokens(rootRef);

  const slices = useMemo(
    () =>
      buildSlices(
        {
          data: props.data,
          categoryColumn: props.category,
          valueColumn: props.value,
          maxSlices: props.maxSlices,
          order: props.order,
          palette: props.palette,
          colors: props.colors,
        },
        { tokens, hiddenSlices },
      ),
    [hiddenSlices, props.category, props.colors, props.data, props.maxSlices, props.order, props.palette, props.value, tokens],
  );

  const drawn = useMemo(() => drawnSlices(slices), [slices]);
  const isEmpty = slices.every((slice) => slice.hidden);

  const [hovered, setHovered] = useState<string | null>(null);
  const highlighted = drawn.some((s) => s.name === hovered) ? hovered : null;

  const [tooltip, setTooltip] = useState<{
    open: boolean;
    x: number;
    y: number;
    items: ChartTooltipItem[];
    rows: Record<string, unknown>[];
  }>({
    open: false,
    x: 0,
    y: 0,
    items: [],
    rows: [],
  });

  useTooltipDismiss({
    plot: rootRef,
    data: drawn,
    close: () => setTooltip((prev) => ({ ...prev, open: false })),
  });

  const formatMeasure = useCallback(
    (val: number) => (props.format ? props.format(val) : formatValue(val)),
    [props.format],
  );

  const readSlice = useCallback(
    (slice: DonutSlice, clientX?: number, clientY?: number) => {
      setHovered(slice.name);
      setTooltip({
        open: true,
        x: clientX ?? 0,
        y: clientY ?? 0,
        items: [sliceTooltipItem(slice, formatMeasure)],
        rows: slice.rows,
      });
    },
    [formatMeasure],
  );

  const legendItems = useMemo(
    () => sliceLegendItems(slices, formatMeasure),
    [formatMeasure, slices],
  );

  const toggleSlice = useCallback(
    (name: string) => {
      const next = toggleHiddenSeries(
        hiddenSlices,
        name,
        drawn.map((s) => s.name),
      );
      setHidden(next);
    },
    [drawn, hiddenSlices, setHidden],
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
      error={error}
      empty={isEmpty}
      centered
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
      <div ref={rootRef} className="flex h-full w-full items-center py-2">
        <div
          role="group"
          aria-label={chartAriaLabel(title, subtitle)}
          className="flex h-3.5 w-full gap-0.5 rounded-sm overflow-hidden"
          style={drawn.length ? undefined : { backgroundColor: tokens.gridline }}
        >
          {drawn.map((slice) => (
            <button
              key={slice.name}
              type="button"
              className="h-full min-w-1 rounded-xs transition-opacity focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
              style={{
                flex: `${slice.percent} 1 0`,
                backgroundColor: slice.color,
                opacity:
                  highlighted && highlighted !== slice.name ? BLUR_OPACITY : undefined,
              }}
              aria-label={`${slice.label}, ${formatMeasure(slice.value)}, ${formatPercent(slice.percent)}`}
              onMouseEnter={(e) => readSlice(slice, e.clientX, e.clientY)}
              onMouseMove={(e) =>
                setTooltip((prev) => ({ ...prev, x: e.clientX, y: e.clientY }))
              }
              onMouseLeave={() => {
                setHovered(null);
                setTooltip((prev) => ({ ...prev, open: false }));
              }}
              onFocus={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                readSlice(slice, rect.left + rect.width / 2, rect.bottom);
              }}
              onBlur={() => {
                setHovered(null);
                setTooltip((prev) => ({ ...prev, open: false }));
              }}
              onClick={() => onSelect?.(sliceEvent(slice))}
            />
          ))}
        </div>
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

export default PercentageBarChart;
