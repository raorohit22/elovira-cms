/**
 * @file sankeyOptions.ts
 * @description ECharts option builder and DAG graph constructor for Sankey diagrams.
 *
 * @module components/charts/sankeyOptions
 */

import type { EChartsCoreOption } from 'echarts/core';
import { BLUR_OPACITY, DATA_LABEL_FONT_SIZE, toNumber } from './axisChartCommon';
import { formatValue } from './format';
import { CHART_FONT_FAMILY } from './measureText';
import { paletteColors, type ChartTokens } from './tokens';
import { mergeDeep } from './utils';
import type {
  ChartPaletteName,
  ChartValueFormatter,
  SankeyChartConfig,
  SankeyGraph,
  SankeyLink,
} from './types';

export interface SankeyOptionContext {
  tokens: ChartTokens;
  format?: ChartValueFormatter;
}

const SANKEY_PALETTE: ChartPaletteName = 'categorical';
const NODE_WIDTH = 12;
const NODE_GAP = 10;
const LINK_OPACITY = 0.4;
const LINK_CURVENESS = 0.1;
const PLOT_INSET = '5%';
const LABEL_INSET = '10%';
const BLANK_NODE = '(Blank)';

export function buildSankeyGraph(
  config: SankeyChartConfig,
  { tokens }: SankeyOptionContext,
): SankeyGraph {
  const rows = (config.data ?? []) as Record<string, unknown>[];
  const names: string[] = [];
  const registered = new Set<string>();
  const outgoing = new Map<string, Set<string>>();

  const register = (name: string) => {
    if (registered.has(name)) return;
    registered.add(name);
    names.push(name);
  };

  const unpainted: Omit<SankeyLink, 'color'>[] = [];

  for (const row of rows) {
    const source = nodeLabel(row[config.sourceColumn]);
    const target = nodeLabel(row[config.targetColumn]);
    const value = toNumber(row[config.valueColumn]);
    if (value === null || value < 0) continue;

    if (reaches(outgoing, target, source)) {
      continue;
    }

    register(source);
    register(target);
    const targets = outgoing.get(source) ?? new Set<string>();
    targets.add(target);
    outgoing.set(source, targets);

    unpainted.push({ source, target, value, row });
  }

  const colors = paletteColors(
    config.palette,
    tokens,
    names.length,
    SANKEY_PALETTE,
  );
  const colorOf = new Map(names.map((name, index) => [name, colors[index]]));

  return {
    nodes: names.map((name) => ({
      name,
      value: throughput(name, unpainted),
      color: colorOf.get(name)!,
    })),
    links: unpainted.map((link) => ({
      ...link,
      color: colorOf.get(link.source)!,
    })),
  };
}

function reaches(
  outgoing: Map<string, Set<string>>,
  from: string,
  to: string,
): boolean {
  const stack = [from];
  const visited = new Set<string>();

  while (stack.length) {
    const node = stack.pop()!;
    if (node === to) return true;
    if (visited.has(node)) continue;
    visited.add(node);
    for (const next of outgoing.get(node) ?? []) stack.push(next);
  }

  return false;
}

function throughput(
  name: string,
  links: { source: string; target: string; value: number }[],
): number {
  let incoming = 0;
  let leaving = 0;
  for (const link of links) {
    if (link.target === name) incoming += link.value;
    if (link.source === name) leaving += link.value;
  }
  return Math.max(incoming, leaving);
}

function nodeLabel(value: unknown): string {
  return value === null || value === undefined || value === ''
    ? BLANK_NODE
    : String(value);
}

function printValue(value: number, format?: ChartValueFormatter): string {
  return format ? format(value) : formatValue(value, 1, true);
}

export function buildSankeyOption(
  config: SankeyChartConfig,
  context: SankeyOptionContext,
): EChartsCoreOption {
  const { tokens, format } = context;
  const graph = buildSankeyGraph(config, context);
  const isVertical = Boolean(config.vertical);

  const option = {
    animation: true,
    animationDuration: 500,
    animationDurationUpdate: 300,
    textStyle: { fontFamily: CHART_FONT_FAMILY },
    series: [
      {
        type: 'sankey' as const,
        name: config.valueColumn,
        orient: (isVertical ? 'vertical' : 'horizontal') as 'vertical' | 'horizontal',
        nodeAlign: config.nodeAlign ?? ('justify' as const),
        top: PLOT_INSET,
        bottom: PLOT_INSET,
        left: PLOT_INSET,
        right: isVertical ? PLOT_INSET : LABEL_INSET,
        nodeWidth: NODE_WIDTH,
        nodeGap: NODE_GAP,
        draggable: false,
        label: {
          show: true,
          position: (isVertical ? 'top' : 'right') as 'top' | 'right',
          color: tokens.dataLabel,
          fontSize: DATA_LABEL_FONT_SIZE,
          formatter: (params: { name: string; value: unknown }) =>
            `${params.name} · ${printValue(Number(params.value), format)}`,
        },
        emphasis: { focus: 'adjacency' as const },
        blur: {
          itemStyle: { opacity: BLUR_OPACITY },
          lineStyle: { opacity: LINK_OPACITY * BLUR_OPACITY },
          label: { opacity: BLUR_OPACITY },
        },
        lineStyle: {
          color: 'source' as const,
          opacity: LINK_OPACITY,
          curveness: LINK_CURVENESS,
        },
        data: graph.nodes.map((node) => ({
          name: node.name,
          value: node.value,
          itemStyle: { color: node.color, borderWidth: 0 },
        })),
        links: graph.links.map((link) => ({
          source: link.source,
          target: link.target,
          value: link.value,
        })),
      },
    ],
  };

  return mergeDeep(option, config.echartOptions);
}
