/**
 * @file SankeyChart.tsx
 * @description Enterprise Sankey diagram component showing directional flow relationships.
 *
 * @module components/charts/SankeyChart
 */

import React, { useCallback, useMemo, useRef, useState } from 'react';
import { SankeyChart as SankeySeries } from 'echarts/charts';
import { registerChartModules, useChart } from './core/useChart';
import { usePlotKeyboard } from './core/usePlotKeyboard';
import { useTooltipDismiss } from './core/useTooltipDismiss';
import { buildSankeyGraph, buildSankeyOption } from './sankeyOptions';
import { formatLabel, formatValue } from './format';
import { useChartTokens, useResolvedConfig } from './tokens';
import { chartAriaLabel, documentDir, elementCenter, plotReading } from './utils';
import ChartContainer from './components/ChartContainer';
import ChartTooltip from './components/ChartTooltip';
import type { ChartTooltipItem, SankeyChartConfig, SankeyChartProps, SankeyLink } from './types';

registerChartModules([SankeySeries]);

interface SankeyReading {
  label: string;
  color: string;
  value: number;
  row?: Record<string, unknown>;
}

export const SankeyChart: React.FC<SankeyChartProps> = (props) => {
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

  const rawConfig = useMemo<SankeyChartConfig>(
    () => ({
      data: props.data,
      sourceColumn: props.source,
      targetColumn: props.target,
      valueColumn: props.value,
      vertical: props.vertical,
      nodeAlign: props.nodeAlign,
      palette: props.palette,
      echartOptions: props.echartOptions,
    }),
    [
      props.data,
      props.echartOptions,
      props.nodeAlign,
      props.palette,
      props.source,
      props.target,
      props.value,
      props.vertical,
    ],
  );

  const config = useResolvedConfig(rawConfig, plotRef);
  const { tokens } = useChartTokens(plotRef);

  const graph = useMemo(() => buildSankeyGraph(config, { tokens }), [config, tokens]);
  const isEmpty = !graph.links.some((link) => link.value > 0);

  const { option: builtOption, error: buildError } = useMemo(() => {
    try {
      return { option: buildSankeyOption(config, { tokens, format }), error: null };
    } catch (e: unknown) {
      return { option: undefined, error: e instanceof Error ? e.message : String(e) };
    }
  }, [config, format, tokens]);

  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [tooltip, setTooltip] = useState<{
    open: boolean;
    x: number;
    y: number;
    label?: string;
    items: ChartTooltipItem[];
    rows: Record<string, unknown>[];
  }>({ open: false, x: 0, y: 0, items: [], rows: [] });

  const linkAt = useCallback(
    (params: { dataType?: string; dataIndex?: number }) => {
      if (params.dataType !== 'edge' || params.dataIndex === undefined) return undefined;
      return graph.links[params.dataIndex];
    },
    [graph.links],
  );

  const linkReading = useCallback(
    (link: SankeyLink): SankeyReading => ({
      label: `${link.source} → ${link.target}`,
      color: link.color,
      value: link.value,
      row: link.row,
    }),
    [],
  );

  const readingAt = useCallback(
    (params: { dataType?: string; dataIndex?: number }): SankeyReading | undefined => {
      const link = linkAt(params);
      if (link) return linkReading(link);
      const node = params.dataIndex !== undefined ? graph.nodes[params.dataIndex] : undefined;
      if (params.dataType !== 'node' || !node) return undefined;
      return { label: node.name, color: node.color, value: node.value };
    },
    [graph.nodes, linkAt, linkReading],
  );

  const showReading = useCallback(
    (r: SankeyReading, x: number, y: number) => {
      setTooltip({
        open: true,
        x,
        y,
        label: r.label,
        items: [
          {
            name: r.label,
            label: formatLabel(props.value),
            color: r.color,
            value: r.value,
            formattedValue: format ? format(r.value) : formatValue(r.value),
            kind: 'series',
          },
        ],
        rows: r.row ? [r.row] : [],
      });
    },
    [format, props.value],
  );

  const showTooltip = useCallback(
    (params: { dataType?: string; dataIndex?: number }) => {
      const r = readingAt(params);
      if (!r) {
        setTooltip((prev) => ({ ...prev, open: false }));
        return;
      }
      showReading(r, pointer.x, pointer.y);
    },
    [pointer.x, pointer.y, readingAt, showReading],
  );

  const chartEvents = useMemo(
    () => ({
      mouseover: (p: unknown) => showTooltip(p as { dataType?: string; dataIndex?: number }),
      mouseout: () => setTooltip((prev) => ({ ...prev, open: false })),
      click: (p: unknown) => {
        const link = linkAt(p as { dataType?: string; dataIndex?: number });
        if (link)
          onSelect?.({
            source: link.source,
            target: link.target,
            value: link.value,
            row: link.row,
          });
      },
    }),
    [linkAt, onSelect, showTooltip],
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

  const { dispatch } = useChart({
    container: plotRef,
    option: builtOption,
    events: chartEvents,
    onZrEvents,
  });

  useTooltipDismiss({
    plot: plotRef,
    data: graph.links,
    close: () => setTooltip((prev) => ({ ...prev, open: false })),
  });

  const [reading, setReading] = useState('');

  const readLink = useCallback(
    (index: number) => {
      const link = graph.links[index];
      if (!link) return;
      const center = elementCenter(plotRef.current ?? undefined);
      const band = linkReading(link);
      dispatch({ type: 'highlight', seriesIndex: 0, dataType: 'edge', dataIndex: index });
      showReading(band, center?.x ?? pointer.x, center?.y ?? pointer.y);
      const formatted = format ? format(band.value) : formatValue(band.value);
      setReading(plotReading(band.label, [{ label: formatLabel(props.value), value: formatted }]));
    },
    [dispatch, format, graph.links, linkReading, pointer.x, pointer.y, props.value, showReading],
  );

  const downplayLink = useCallback(
    (index: number | null) => {
      if (index === null) return;
      dispatch({ type: 'downplay', seriesIndex: 0, dataType: 'edge', dataIndex: index });
    },
    [dispatch],
  );

  const keyboard = usePlotKeyboard({
    marks: graph.links,
    key: (link) => `${link.source} ${link.target}`,
    move: (index, prev) => {
      downplayLink(prev);
      readLink(index);
    },
    activate: (index) => {
      const link = graph.links[index];
      if (link)
        onSelect?.({ source: link.source, target: link.target, value: link.value, row: link.row });
    },
    clear: (prev) => {
      downplayLink(prev);
      setTooltip((p) => ({ ...p, open: false }));
      setReading('');
    },
  });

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

export default SankeyChart;
