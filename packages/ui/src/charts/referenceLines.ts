/**
 * @file referenceLines.ts
 * @description Reference line markLine builders and host series generation.
 *
 * @module components/charts/referenceLines
 */

import {
  DATA_LABEL_FONT_SIZE,
  MARK_Z,
  dashedLine,
  referenceLineAxis,
  toNumber,
} from './axisChartCommon';
import { translucent, type ChartTokens } from './tokens';
import type { ReferenceLine, ReferenceLineLabelPlacement } from './types';

const REFERENCE_LINE_WIDTH = 1;
const REFERENCE_LINE_Z = MARK_Z.line + 1;
const LABEL_PADDING = [2, 4];

const LABEL_PLACEMENTS: Record<ReferenceLineLabelPlacement, string> = {
  'start-top': 'insideStartTop',
  'start-bottom': 'insideStartBottom',
  'end-top': 'insideEndTop',
  'end-bottom': 'insideEndBottom',
};

const DEFAULT_LABEL_PLACEMENT: ReferenceLineLabelPlacement = 'end-top';
const LABEL_PLATE_OPACITY = 80;
const HOST_SERIES_NAME = '__frappe-ui-reference-lines';

export interface ReferenceLineContext {
  tokens: ChartTokens;
  horizontal: boolean;
  hasSecondaryValueAxis: boolean;
  hasCategoryAxis?: boolean;
  hostSeriesType?: 'line' | 'scatter';
}

export function buildReferenceLineSeries(
  lines: ReferenceLine[] | undefined,
  ctx: ReferenceLineContext,
): Record<string, unknown>[] {
  if (!lines?.length) return [];

  const axisIndexKey = ctx.horizontal ? 'xAxisIndex' : 'yAxisIndex';
  const hosts: Record<string, unknown>[] = [];

  for (const axisIndex of [0, 1]) {
    const data = lines
      .filter((line) => hostIndex(line, ctx) === axisIndex)
      .map((line) => markLineEntry(line, ctx))
      .filter((entry) => entry !== null);

    if (!data.length) continue;
    hosts.push({
      type: ctx.hostSeriesType ?? 'line',
      name: `${HOST_SERIES_NAME}-${axisIndex}`,
      data: [],
      silent: true,
      z: REFERENCE_LINE_Z,
      [axisIndexKey]: axisIndex,
      markLine: { silent: true, symbol: 'none', data },
    });
  }

  return hosts;
}

function hostIndex(line: ReferenceLine, ctx: ReferenceLineContext): number {
  return referenceLineAxis(line, ctx.hasSecondaryValueAxis) === 'y2' ? 1 : 0;
}

function markLineEntry(
  line: ReferenceLine,
  { tokens, horizontal, hasCategoryAxis = true }: ReferenceLineContext,
): Record<string, unknown> | null {
  const onXAxis = line.axis === 'x';
  const onCategoryAxis = onXAxis && hasCategoryAxis;
  const at = onCategoryAxis ? line.value : toNumber(line.value);
  if (at === null || at === undefined || at === '') return null;

  const axisKey = onXAxis !== horizontal ? 'xAxis' : 'yAxis';
  const color = line.color || tokens.axisLabel;

  return {
    [axisKey]: at,
    lineStyle: {
      ...(line.dashed ? dashedLine(REFERENCE_LINE_WIDTH) : {}),
      width: REFERENCE_LINE_WIDTH,
      color,
    },
    label: line.label
      ? {
          show: true,
          position:
            LABEL_PLACEMENTS[line.labelPlacement ?? DEFAULT_LABEL_PLACEMENT],
          formatter: () => line.label,
          color,
          fontSize: DATA_LABEL_FONT_SIZE,
          backgroundColor: translucent(tokens.backdrop, LABEL_PLATE_OPACITY),
          padding: LABEL_PADDING,
        }
      : { show: false },
  };
}
