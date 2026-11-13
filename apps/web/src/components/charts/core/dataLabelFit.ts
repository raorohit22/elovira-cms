/**
 * @file dataLabelFit.ts
 * @description Measures post-layout data label overflow to dynamically raise axes.
 *
 * @module components/charts/core/dataLabelFit
 */

import type { ECharts } from 'echarts/core';

export type DataLabelSide = 'top' | 'right' | 'left';
const DEFAULT_LABEL_DISTANCE = 5;

export function nextAxisTick(chart: ECharts, axis: 'xAxis' | 'yAxis') {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ticks = (chart as any)
    .getModel()
    .getComponent(axis, 0)
    ?.axis?.scale?.getTicks?.();
  if (!ticks || ticks.length < 2) return null;
  const last = ticks[ticks.length - 1].value;
  const interval = last - ticks[ticks.length - 2].value;
  return { max: last + interval, interval };
}

export function dataLabelOverflow(
  chart: ECharts,
  side: DataLabelSide,
  bound: number,
): number | null {
  const width = chart.getWidth();
  let overflow: number | null = null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (chart as any).getModel().eachSeries((series: any) => {
    if (!series.get(['label', 'show'])) return;
    if (series.get(['label', 'position']) === 'inside') return;
    const distance = series.get(['label', 'distance']) ?? DEFAULT_LABEL_DISTANCE;
    const data = series.getData();
    const points = data.getLayout('points');

    data.each((index: number) => {
      const el = data.getItemGraphicEl(index);
      const label = (el?.getSymbolPath?.() ?? el)?.getTextContent?.();
      const tip = markTip(
        points
          ? [points[index * 2], points[index * 2 + 1]]
          : data.getItemLayout(index),
        side,
      );
      if (!label || tip === null || Number.isNaN(tip)) return;
      const box = label.getBoundingRect();

      const reach =
        side === 'top'
          ? bound - (tip - distance - box.height)
          : side === 'right'
            ? tip + distance + box.width - (width - bound)
            : bound - (tip - distance - box.width);
      overflow = Math.max(overflow ?? -Infinity, reach);
    });
  });

  return overflow;
}

export function referenceLabelOverflow(
  chart: ECharts,
  side: DataLabelSide,
  bound: number,
): number | null {
  const width = chart.getWidth();
  let overflow: number | null = null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (chart as any).getModel().eachComponent('markLine', (markLine: any) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const view = (chart as any).getViewOfComponentModel(markLine);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    view?.group.traverse((rule: any) => {
      const label = rule.getTextContent?.();
      if (!label || label.ignore || !rule.beforeUpdate) return;
      rule.beforeUpdate();
      const box = label.getBoundingRect().clone();
      box.applyTransform(label.getLocalTransform());

      const reach =
        side === 'top'
          ? bound - box.y
          : side === 'right'
            ? box.x + box.width - (width - bound)
            : bound - box.x;
      overflow = Math.max(overflow ?? -Infinity, reach);
    });
  });

  return overflow;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function markTip(layout: any, side: DataLabelSide): number | null {
  if (!layout) return null;
  if (Array.isArray(layout)) return side === 'top' ? layout[1] : layout[0];
  const { x, y, width, height } = layout;
  if (side === 'top') return Math.min(y, y + height);
  if (side === 'right') return Math.max(x, x + width);
  return Math.min(x, x + width);
}

export function fitAxisLabels(options: {
  instance: unknown;
  builtOption: unknown;
  horizontal: boolean;
  dir: 'ltr' | 'rtl';
  raisedForRef: { current: unknown };
}): void {
  const { instance, builtOption, horizontal, dir, raisedForRef } = options;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const opt = builtOption as any;
  if (!instance || !opt?.grid || raisedForRef.current === opt) return;

  const vAxis = horizontal ? 'xAxis' : 'yAxis';
  const primary = [opt[vAxis]].flat()[0];
  if (primary?.max != null) return;

  const side = horizontal ? (dir === 'rtl' ? 'left' : 'right') : 'top';
  if (typeof opt.grid[side] !== 'number') return;

  const overflow = Math.max(
    dataLabelOverflow(instance as ECharts, side, opt.grid[side]) ?? -Infinity,
    referenceLabelOverflow(instance as ECharts, side, opt.grid[side]) ?? -Infinity,
  );
  if (overflow <= 0) return;

  const tick = nextAxisTick(instance as ECharts, vAxis);
  if (tick === null) return;
  raisedForRef.current = opt;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (instance as any).setOption({ [vAxis]: [tick] });
}

