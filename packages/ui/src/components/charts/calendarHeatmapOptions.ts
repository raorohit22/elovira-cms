/**
 * @file calendarHeatmapOptions.ts
 * @description ECharts option builder for Calendar Heatmap charts.
 *
 * @module components/charts/calendarHeatmapOptions
 */

import type { EChartsCoreOption } from 'echarts/core';
import { AXIS_LABEL_FONT_SIZE, AXIS_LABEL_MARGIN } from './axisChartCommon';
import {
  CELL_BORDER_WIDTH,
  CELL_RADIUS,
  hoverCellColor,
  sampleRamp,
  visualMapMin,
} from './heatmapMatrix';
import { CHART_FONT_FAMILY } from './measureText';
import type { ChartTokens } from './tokens';
import { mergeDeep } from './utils';
import type {
  CalendarHeatmapChartConfig,
  CalendarHeatmapGrid,
} from './types';
import {
  bandLabel,
  bandMonthLabels,
  buildCalendarHeatmapGrid,
  dayNames,
  layoutCalendar,
  monthNames,
  weekStartDay,
} from './calendarHeatmapGrid';

export * from './calendarHeatmapGrid';

export interface CalendarHeatmapOptionContext {
  tokens: ChartTokens;
  width?: number;
  height?: number;
}

function monthLabelFormatter(shown: Set<string>) {
  return (params: { yyyy: string; MM: string; nameMap: string }) =>
    shown.has(`${params.yyyy}-${params.MM}`) ? params.nameMap : '';
}

export function buildCalendarHeatmapOption(
  config: CalendarHeatmapChartConfig,
  context: CalendarHeatmapOptionContext,
  grid: CalendarHeatmapGrid = buildCalendarHeatmapGrid(config, context.tokens),
): EChartsCoreOption {
  const { tokens } = context;
  const isMultiBand = grid.bands.length > 1;
  const layout = layoutCalendar(grid, config, context);
  const size = layout.cellSize;

  const labelStyle = {
    color: tokens.axisLabel,
    fontSize: AXIS_LABEL_FONT_SIZE,
    fontFamily: CHART_FONT_FAMILY,
  };

  const firstDay = weekStartDay(config);
  const calendar = grid.bands.map((band, index) => ({
    range: band.span,
    orient: 'horizontal' as const,
    left: layout.left,
    top: layout.tops[index],
    cellSize: [size, size] as [number, number],
    splitLine: { show: false },
    itemStyle: { color: 'transparent', borderWidth: 0 },
    dayLabel: {
      show: layout.dayGutter > 0,
      ...labelStyle,
      firstDay,
      nameMap: dayNames(firstDay),
      margin: AXIS_LABEL_MARGIN,
    },
    monthLabel: {
      ...labelStyle,
      nameMap: monthNames(),
      align: 'left' as const,
      margin: AXIS_LABEL_MARGIN / 2,
      formatter: monthLabelFormatter(
        new Set(bandMonthLabels(band, firstDay, size)),
      ),
    },
    yearLabel: {
      show: isMultiBand,
      ...labelStyle,
      color: tokens.axisTitle,
      fontWeight: 'normal',
      position: 'left' as const,
      margin: layout.dayGutter + AXIS_LABEL_MARGIN / 2,
      formatter: bandLabel(band.span),
    },
  }));

  const cellStyle = {
    borderRadius: CELL_RADIUS,
    borderWidth: CELL_BORDER_WIDTH,
    borderColor: tokens.backdrop,
  };

  const dataSeries = grid.bands.map((band, index) => ({
    type: 'heatmap' as const,
    coordinateSystem: 'calendar' as const,
    calendarIndex: index,
    name: config.valueColumn,
    itemStyle: cellStyle,
    emphasis: {
      focus: 'none' as const,
      itemStyle: { ...cellStyle, shadowBlur: 0, shadowColor: 'transparent' },
    },
    data: band.cells.map((cell) => ({
      value: [cell.date, cell.value],
      emphasis: { itemStyle: { color: hoverCellColor(cell.color) } },
    })),
  }));

  const emptyStyle = { ...cellStyle, color: tokens.gridline };
  const emptySeries = grid.bands.map((_, index) => ({
    type: 'heatmap' as const,
    coordinateSystem: 'calendar' as const,
    calendarIndex: index,
    itemStyle: emptyStyle,
    emphasis: {
      focus: 'none' as const,
      itemStyle: { ...emptyStyle, shadowBlur: 0, shadowColor: 'transparent' },
    },
    data: grid.days
      .filter((day) => day.band === index && !day.cell)
      .map((day) => [day.date, 0]),
  }));

  const option = {
    animation: true,
    animationDuration: 500,
    animationDurationUpdate: 300,
    textStyle: { fontFamily: CHART_FONT_FAMILY },
    calendar,
    visualMap: [
      {
        type: 'continuous' as const,
        show: false,
        calculable: false,
        min: visualMapMin(grid),
        max: grid.max,
        inRange: { color: sampleRamp(grid.stops) },
        seriesIndex: dataSeries.map((_, index) => index),
      },
      {
        type: 'continuous' as const,
        show: false,
        calculable: false,
        min: 0,
        max: 1,
        inRange: { opacity: [1, 1] },
        seriesIndex: emptySeries.map((_, index) => dataSeries.length + index),
      },
    ],
    series: [...dataSeries, ...emptySeries],
  };

  return mergeDeep(option, config.echartOptions);
}
