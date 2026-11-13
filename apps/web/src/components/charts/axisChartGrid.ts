/**
 * @file axisChartGrid.ts
 * @description Cartesian chart grid configuration and base option builders.
 *
 * @module components/charts/axisChartGrid
 */

import { CHART_FONT_FAMILY } from './measureText';
import type { ChartTokens } from './tokens';
import { EDGE_PAD } from './axisChartConstants';

/** Option keys that hold for any cartesian chart, whatever it draws. */
export function axisChartBase(
  tokens: ChartTokens,
  axisPointer: 'shadow' | 'line',
) {
  return {
    animation: true,
    animationDuration: 500,
    animationDurationUpdate: 300,
    textStyle: { fontFamily: CHART_FONT_FAMILY },
    tooltip: {
      trigger: 'axis' as const,
      showContent: false,
      axisPointer: {
        z: 1,
        ...(axisPointer === 'shadow'
          ? {
              type: 'shadow' as const,
              shadowStyle: { color: tokens.gridline, opacity: 0.7 },
            }
          : {
              type: 'line' as const,
              lineStyle: { color: tokens.axisLine, width: 1 },
            }),
      },
    },
  };
}

export function buildAxisGrid(opts: {
  horizontal: boolean;
  xAxisTitle?: string;
}) {
  const { horizontal, xAxisTitle } = opts;

  return {
    top: 8,
    bottom: 0,
    left: EDGE_PAD,
    right: xAxisTitle && horizontal ? 24 : EDGE_PAD,
    outerBoundsMode: 'same' as const,
    outerBoundsContain: 'all' as const,
  };
}
