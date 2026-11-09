/**
 * @file index.ts
 * @description Public entrypoint for the enterprise ECharts chart library ported from frappe-ui.
 *
 * @module components/charts
 */

// Core chart components
export { AreaChart } from './AreaChart';
export { BarChart } from './BarChart';
export { LineChart } from './LineChart';
export { DonutChart } from './DonutChart';
export { PercentageBarChart } from './PercentageBarChart';
export { FunnelChart } from './FunnelChart';
export { HeatmapChart } from './HeatmapChart';
export { CalendarHeatmapChart } from './CalendarHeatmapChart';
export { SankeyChart } from './SankeyChart';
export { ScatterChart } from './ScatterChart';
export { NumberCard } from './NumberCard';

// Chrome and layout components
export { ChartCard } from './components/ChartCard';
export { ChartContainer } from './components/ChartContainer';
export { ChartLegend } from './components/ChartLegend';
export { ChartScale } from './components/ChartScale';
export { ChartTooltip } from './components/ChartTooltip';

// Core lifecycle & interaction hooks
export { useChart, registerChartModules } from './core/useChart';
export { useAxisChart } from './core/useAxisChart';
export { useAxisChartTooltip } from './core/useAxisChartTooltip';
export { usePlotKeyboard } from './core/usePlotKeyboard';
export { useTooltipDismiss } from './core/useTooltipDismiss';
export { debounce } from './core/debounce';

// Theme tokens & styling
export {
  useChartTokens,
  useResolvedConfig,
  resolveCssVariables,
  paletteColors,
  DEFAULT_PALETTE,
} from './tokens';

// Number card & sparkline helpers
export {
  formatCardValue,
  formatCardDelta,
  deltaTone,
  deltaDirection,
} from './numberCardFormat';
export {
  sparklinePoints,
  sparklineLinePath,
  sparklineAreaPath,
  sparklineBars,
} from './sparkline';

// Formatting & accessibility utilities
export {
  formatValue,
  formatDate,
  formatLabel,
  formatPercent,
} from './format';
export {
  chartAriaLabel,
  documentDir,
  plotReading,
  elementCenter,
} from './utils';

// Series & options builders
export { buildHeatmapMatrix, buildHeatmapOption } from './heatmapOptions';
export { buildCalendarHeatmapGrid, buildCalendarHeatmapOption } from './calendarHeatmapOptions';
export { buildSankeyGraph, buildSankeyOption } from './sankeyOptions';
export { buildScatterSeries, buildScatterOption } from './scatterOptions';
export { buildDonutChartOption } from './donutChartOptions';

// Types
export * from './types';
