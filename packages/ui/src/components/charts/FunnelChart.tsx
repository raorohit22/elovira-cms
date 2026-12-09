/**
 * @file FunnelChart.tsx
 * @description Enterprise segmented funnel chart with stage progression metrics.
 *
 * @module components/charts/FunnelChart
 */

import React, { useCallback, useMemo, useRef, useState } from 'react';
import { formatPercent, formatValue } from './format';
import { buildFunnelStages, funnelShapes } from './funnelGeometry';
import { useTooltipDismiss } from './core/useTooltipDismiss';
import { paletteColors, useChartTokens } from './tokens';
import { documentDir } from './utils';
import ChartContainer from './components/ChartContainer';
import ChartTooltip from './components/ChartTooltip';
import type {
  ChartPaletteName,
  ChartTooltipItem,
  FunnelChartConfig,
  FunnelChartProps,
  FunnelStage,
} from './types';

const VIEW_WIDTH = 1000;
const VIEW_HEIGHT = 100;
const FUNNEL_PALETTE: ChartPaletteName = 'sequential';

export const FunnelChart: React.FC<FunnelChartProps> = (props) => {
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
  } = props;

  const rootRef = useRef<HTMLDivElement>(null);
  const dir = props.dir ?? documentDir();

  const config = useMemo<FunnelChartConfig>(
    () => ({
      data: props.data,
      categoryColumn: props.category,
      valueColumn: props.value,
      palette: props.palette,
      dir,
    }),
    [dir, props.category, props.data, props.palette, props.value],
  );

  const stages = useMemo(() => buildFunnelStages(config), [config]);
  const isEmpty = stages.length === 0;

  const shapes = useMemo(
    () =>
      funnelShapes(
        stages.map((stage) => stage.value),
        { width: VIEW_WIDTH, height: VIEW_HEIGHT, dir },
      ),
    [dir, stages],
  );

  const { tokens } = useChartTokens(rootRef);

  const colors = useMemo(() => {
    const assigned = paletteColors(
      props.palette,
      tokens,
      stages.length,
      FUNNEL_PALETTE,
    );
    return (props.palette ?? FUNNEL_PALETTE) === 'sequential'
      ? assigned.slice().reverse()
      : assigned;
  }, [props.palette, stages.length, tokens]);

  const [hovered, setHovered] = useState<number | null>(null);
  const [tooltip, setTooltip] = useState<{
    open: boolean;
    x: number;
    y: number;
    label?: string;
    items: ChartTooltipItem[];
    rows: Record<string, unknown>[];
  }>({
    open: false,
    x: 0,
    y: 0,
    label: undefined,
    items: [],
    rows: [],
  });

  useTooltipDismiss({
    plot: rootRef,
    data: stages,
    close: () => setTooltip((prev) => ({ ...prev, open: false })),
  });

  const formatMeasure = useCallback(
    (val: number) => (props.format ? props.format(val) : formatValue(val)),
    [props.format],
  );

  const readStage = useCallback(
    (stage: FunnelStage, clientX?: number, clientY?: number) => {
      setHovered(stage.index);

      const items: ChartTooltipItem[] = [
        {
          name: String(stage.index),
          label: stage.label,
          color: colors[stage.index],
          value: stage.value,
          formattedValue: formatMeasure(stage.value),
          kind: 'series',
        },
        {
          name: 'ofFirst',
          label: `of ${stages[0]?.label ?? ''}`,
          value: stage.percentOfFirst,
          formattedValue: formatPercent(stage.percentOfFirst),
          kind: 'context',
        },
      ];

      if (stage.index > 1) {
        items.push({
          name: 'ofPrevious',
          label: `of ${stages[stage.index - 1].label}`,
          value: stage.percentOfPrevious,
          formattedValue: formatPercent(stage.percentOfPrevious),
          kind: 'context',
        });
      }

      setTooltip({
        open: true,
        x: clientX ?? 0,
        y: clientY ?? 0,
        label: stage.label,
        items,
        rows: [stage.row],
      });
    },
    [colors, formatMeasure, stages],
  );

  const gridStyle = useMemo(
    () => ({
      gridTemplateColumns: `repeat(${Math.max(1, stages.length)}, minmax(0, 1fr))`,
    }),
    [stages.length],
  );

  return (
    <ChartContainer
      title={title}
      subtitle={subtitle}
      loading={loading}
      error={error}
      empty={isEmpty}
      dir={dir}
      actions={actions}
      titleSuffix={titleSuffix}
      renderLoading={renderLoading}
      renderError={renderError}
      renderEmpty={renderEmpty}
    >
      <div ref={rootRef} className="relative flex h-full w-full flex-col">
        {/* Stage Headers */}
        <div className="relative mb-4 grid gap-1" style={gridStyle}>
          {stages.map((stage) => (
            <div
              key={stage.index}
              className="flex min-w-0 flex-col gap-0.5 px-2"
            >
              <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                {stage.label}
              </div>
              <div className="truncate text-sm font-semibold tabular-nums text-slate-800 dark:text-slate-100">
                {formatMeasure(stage.value)}
              </div>
              {stage.index > 0 && (
                <div className="truncate text-2xs tabular-nums text-slate-400">
                  {formatPercent(stage.percentOfFirst)}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Silhouette SVG */}
        <div className="relative min-h-0 flex-1">
          <svg
            className="absolute inset-0 h-full w-full"
            viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {shapes.map((shape) => (
              <path
                key={shape.index}
                d={shape.d}
                fill={colors[shape.index]}
                className="transition-opacity duration-150"
                style={{
                  opacity:
                    hovered !== null && hovered !== shape.index ? 0.7 : 1,
                }}
              />
            ))}
          </svg>
        </div>

        {/* Column Interactive Targets */}
        <div className="absolute inset-0 grid" style={gridStyle}>
          {stages.map((stage) => (
            <button
              key={stage.index}
              type="button"
              className="h-full w-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm"
              aria-label={`${stage.label}, ${formatMeasure(stage.value)}`}
              onMouseEnter={(e) => readStage(stage, e.clientX, e.clientY)}
              onMouseMove={(e) =>
                setTooltip((prev) => ({ ...prev, x: e.clientX, y: e.clientY }))
              }
              onMouseLeave={() => {
                setHovered(null);
                setTooltip((prev) => ({ ...prev, open: false }));
              }}
              onFocus={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                readStage(stage, rect.left + rect.width / 2, rect.bottom);
              }}
              onBlur={() => {
                setHovered(null);
                setTooltip((prev) => ({ ...prev, open: false }));
              }}
              onClick={() =>
                onSelect?.({
                  name: stage.name,
                  label: stage.label,
                  value: stage.value,
                  row: stage.row,
                })
              }
            />
          ))}
        </div>
      </div>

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

export default FunnelChart;
