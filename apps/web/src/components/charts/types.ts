/**
 * @file types.ts
 * @description Enterprise TypeScript Type Definitions for all ECharts Visualizations.
 *
 * Covers:
 * - Common Base Props, Axis Configurations, Series Styles, and Reference Lines.
 * - Cartesian Configurations: Bar, Line, Area.
 * - Part-to-Whole Configurations: Donut, PercentageBar.
 * - Stage & Funnel Configurations.
 * - Matrix & Heatmap Configurations: 2D Heatmap, Calendar Heatmap.
 * - Flow Configurations: Sankey.
 * - Distribution Configurations: Scatter / Bubble.
 * - Metric Card Configurations: NumberCard with Sparklines.
 * - Accessibility, Tooltip, and Legend Event Types.
 *
 * @module components/charts/types
 */

import type React from 'react';
import type { ECharts } from 'echarts/core';

export type ChartDir = 'ltr' | 'rtl';

/** Ref exposed by ECharts-backed chart components */
export interface ChartExposed {
  /** The instantiated ECharts instance once initialized */
  chart: ECharts | undefined;
}

/** ECharts option deep-merge escape hatch */
export type EchartOptionsOverride = Record<string, unknown>;

export type ChartPaletteName = 'sequential' | 'categorical' | 'diverging';
export type ChartPalette = ChartPaletteName | string[];

export type TimeGrain = 'minute' | 'hour' | 'day' | 'week' | 'month' | 'quarter' | 'year';

export interface ChartXAxisConfig {
  key: string;
  type?: 'category' | 'time' | 'value';
  timeGrain?: TimeGrain;
  title?: string;
  echartOptions?: EchartOptionsOverride;
}

export interface ChartYAxisConfig {
  title?: string;
  min?: number;
  max?: number;
  integer?: boolean;
  echartOptions?: EchartOptionsOverride;
}

export type ChartMark = 'bar' | 'line' | 'area';

export interface AxisChartSeriesConfig {
  name: string;
  label?: string;
  color?: string;
  type?: ChartMark;
  axis?: 'y' | 'y2';
  format?: ChartValueFormatter;
  showDataLabels?: boolean;
  stackName?: string;
  dashed?: boolean;
  showDataPoints?: boolean;
  smooth?: boolean;
  connectNulls?: boolean;
  echartOptions?: EchartOptionsOverride;
}

export type ReferenceLineLabelPlacement =
  | 'start-top'
  | 'start-bottom'
  | 'end-top'
  | 'end-bottom';

export interface ReferenceLine {
  value: number | string | Date;
  axis?: 'y' | 'y2' | 'x';
  label?: string;
  labelPlacement?: ReferenceLineLabelPlacement;
  color?: string;
  dashed?: boolean;
}

export interface AxisChartBaseConfig {
  data: Record<string, unknown>[];
  xAxis: ChartXAxisConfig;
  yAxis?: ChartYAxisConfig;
  y2Axis?: ChartYAxisConfig;
  series: AxisChartSeriesConfig[];
  referenceLines?: ReferenceLine[];
  title?: string;
  subtitle?: string;
  palette?: ChartPalette;
  dir?: ChartDir;
  echartOptions?: EchartOptionsOverride;
}

export type AxisChartConfig = AxisChartBaseConfig & {
  type: ChartMark;
  stacked?: boolean | 'normalized';
  horizontal?: boolean;
};

export type SliceOrder = 'size' | 'rows';
export type DonutVariant = 'full' | 'half';

export interface DonutChartConfig {
  data: Record<string, unknown>[];
  categoryColumn: string;
  valueColumn: string;
  title?: string;
  subtitle?: string;
  maxSlices?: number;
  order?: SliceOrder;
  palette?: ChartPalette;
  colors?: Record<string, string>;
  showDataLabels?: boolean;
  centerLabel?: string;
  variant?: DonutVariant;
  dir?: ChartDir;
  echartOptions?: EchartOptionsOverride;
}

export interface DonutSlice {
  name: string;
  label: string;
  value: number;
  percent: number;
  color: string;
  hidden: boolean;
  rows: Record<string, unknown>[];
  isOthers: boolean;
}

export interface DonutSliceEvent {
  name: string;
  label: string;
  value: number;
  percent: number;
  rows: Record<string, unknown>[];
}

export interface DonutCenterData {
  label: string;
  value: number;
  formattedValue: string;
  percent?: number;
}

export interface FunnelChartConfig {
  data: Record<string, unknown>[];
  categoryColumn: string;
  valueColumn: string;
  title?: string;
  subtitle?: string;
  palette?: ChartPalette;
  dir?: ChartDir;
}

export interface FunnelStage {
  index: number;
  name: string;
  label: string;
  value: number;
  percentOfFirst: number;
  percentOfPrevious: number;
  row: Record<string, unknown>;
}

export interface FunnelStageEvent {
  name: string;
  label: string;
  value: number;
  row: Record<string, unknown>;
}

export type HeatmapPalette = 'sequential' | 'diverging' | string[];

export interface HeatmapAxisOptions {
  format?: ChartCategoryFormatter;
}

export interface HeatmapChartConfig {
  data: Record<string, unknown>[];
  xColumn: string;
  yColumn: string;
  valueColumn: string;
  title?: string;
  subtitle?: string;
  palette?: HeatmapPalette;
  min?: number;
  max?: number;
  showDataLabels?: boolean;
  dir?: ChartDir;
  echartOptions?: EchartOptionsOverride;
}

export interface HeatmapCell {
  x: string;
  y: string;
  xIndex: number;
  yIndex: number;
  value: number;
  color: string;
  row: Record<string, unknown>;
}

export interface HeatmapMatrix {
  xCategories: string[];
  yCategories: string[];
  xValues: Map<string, unknown>;
  yValues: Map<string, unknown>;
  cells: HeatmapCell[];
  min: number;
  max: number;
  stops: string[];
}

export interface HeatmapCellEvent {
  x: string;
  y: string;
  value: number;
  row: Record<string, unknown>;
}

export type CalendarHeatmapWeekStart =
  | 'sunday'
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday';

export interface CalendarHeatmapChartConfig {
  data: Record<string, unknown>[];
  dateColumn: string;
  valueColumn: string;
  title?: string;
  subtitle?: string;
  palette?: HeatmapPalette;
  min?: number;
  max?: number;
  start?: string | Date;
  end?: string | Date;
  weekStart?: CalendarHeatmapWeekStart;
  echartOptions?: EchartOptionsOverride;
}

export interface CalendarHeatmapCell {
  date: string;
  value: number;
  color: string;
  row: Record<string, unknown>;
}

export interface CalendarHeatmapDay {
  date: string;
  band: number;
  cell?: CalendarHeatmapCell;
  seriesIndex: number;
  dataIndex: number;
}

export interface CalendarHeatmapBand {
  start: string;
  end: string;
  span: [string, string];
  weeks: number;
  cells: CalendarHeatmapCell[];
}

export interface CalendarHeatmapGrid {
  bands: CalendarHeatmapBand[];
  cells: CalendarHeatmapCell[];
  days: CalendarHeatmapDay[];
  min: number;
  max: number;
  stops: string[];
}

export interface CalendarHeatmapCellEvent {
  date: string;
  value: number;
  row: Record<string, unknown>;
}

export type SankeyNodeAlign = 'left' | 'right' | 'justify';

export interface SankeyChartConfig {
  data: Record<string, unknown>[];
  sourceColumn: string;
  targetColumn: string;
  valueColumn: string;
  title?: string;
  subtitle?: string;
  vertical?: boolean;
  nodeAlign?: SankeyNodeAlign;
  palette?: ChartPalette;
  echartOptions?: EchartOptionsOverride;
}

export interface SankeyNode {
  name: string;
  value: number;
  color: string;
}

export interface SankeyLink {
  source: string;
  target: string;
  value: number;
  color: string;
  row: Record<string, unknown>;
}

export interface SankeyGraph {
  nodes: SankeyNode[];
  links: SankeyLink[];
}

export interface SankeyLinkEvent {
  source: string;
  target: string;
  value: number;
  row: Record<string, unknown>;
}

export interface ScatterChartConfig {
  data: Record<string, unknown>[];
  xColumn: string;
  yColumn: string;
  sizeColumn?: string;
  splitByColumn?: string;
  labelColumn?: string;
  showDataLabels?: boolean;
  title?: string;
  subtitle?: string;
  xAxis?: ChartYAxisConfig;
  yAxis?: ChartYAxisConfig;
  referenceLines?: ReferenceLine[];
  palette?: ChartPalette;
  dir?: ChartDir;
  echartOptions?: EchartOptionsOverride;
}

export interface ScatterPoint {
  x: number;
  y: number;
  size: number | null;
  symbolSize: number;
  label?: string;
  row: Record<string, unknown>;
}

export interface ScatterSeries {
  name: string;
  label: string;
  color: string;
  points: ScatterPoint[];
}

export interface ScatterPointEvent {
  name: string;
  x: number;
  y: number;
  size: number | null;
  label?: string;
  row: Record<string, unknown>;
}

export type AxisTitlePlacement = 'top' | 'bottom';

export interface ChartLegendItem {
  name: string;
  label: string;
  color: string;
  hidden: boolean;
  hint?: string;
  weight?: number;
  formattedValue?: string;
}

export interface ChartTooltipItem {
  name: string;
  label: string;
  color?: string;
  value: number | string;
  formattedValue: string;
  percent?: number;
  kind: 'series' | 'context';
}

export interface ChartTooltipSlotProps {
  label?: string;
  items: ChartTooltipItem[];
  rows: Record<string, unknown>[];
}

export interface ChartDatapointEvent {
  name: string;
  value: number;
  row: Record<string, unknown>;
}

export type ChartValueFormatter = (value: number) => string;
export type ChartCategoryFormatter = (value: unknown) => string;
export type ChartTooltipFormatter = (value: number | string) => string;

export interface ChartBaseProps {
  title?: string;
  subtitle?: string;
  dir?: ChartDir;
  loading?: boolean;
  error?: string | null;
  empty?: boolean;
  className?: string;
  style?: React.CSSProperties;
  actions?: React.ReactNode;
  titleSuffix?: React.ReactNode;
  renderLoading?: () => React.ReactNode;
  renderError?: (error?: string | null) => React.ReactNode;
  renderEmpty?: () => React.ReactNode;
}

export interface ChartXAxisOptions {
  title?: string;
  type?: 'category' | 'time' | 'value';
  timeGrain?: TimeGrain;
  format?: ChartCategoryFormatter;
  echartOptions?: EchartOptionsOverride;
}

export interface ChartValueAxisOptions {
  title?: string;
  min?: number;
  max?: number;
  format?: ChartValueFormatter;
  integer?: boolean;
  echartOptions?: EchartOptionsOverride;
}

export interface SeriesStyle {
  label?: string;
  color?: string;
  type?: ChartMark;
  format?: ChartValueFormatter;
  showDataLabels?: boolean;
  stackName?: string;
  dashed?: boolean;
  showDataPoints?: boolean;
  smooth?: boolean;
  connectNulls?: boolean;
  echartOptions?: EchartOptionsOverride;
}

export interface ChartTooltipColumn {
  name: string;
  label?: string;
  format?: ChartTooltipFormatter;
}

export interface AxisChartProps extends ChartBaseProps {
  data: Record<string, unknown>[];
  x: string;
  y: string | string[];
  y2?: string | string[];
  splitBy?: string;
  maxSeries?: number;
  seriesConfig?: Record<string, SeriesStyle>;
  showDataLabels?: boolean;
  smooth?: boolean;
  showDataPoints?: boolean;
  dashed?: boolean;
  connectNulls?: boolean;
  hiddenSeries?: string[];
  onHiddenSeriesChange?: (series: string[]) => void;
  tooltipColumns?: ChartTooltipColumn[];
  xAxis?: ChartXAxisOptions;
  yAxis?: ChartValueAxisOptions;
  y2Axis?: ChartValueAxisOptions;
  palette?: ChartPalette;
  stacked?: boolean | 'normalized';
  referenceLines?: ReferenceLine[];
  echartOptions?: EchartOptionsOverride;
  onSelect?: (event: ChartDatapointEvent) => void;
  renderTooltip?: (props: ChartTooltipSlotProps) => React.ReactNode;
}

export interface BarChartProps extends AxisChartProps {
  horizontal?: boolean;
}

export type LineChartProps = AxisChartProps;
export type AreaChartProps = AxisChartProps;

export interface DonutCenterProps {
  label: string;
  value: number;
  formattedValue: string;
  percent?: number;
}

export interface DonutChartProps extends ChartBaseProps {
  data: Record<string, unknown>[];
  category: string;
  value: string;
  maxSlices?: number;
  order?: SliceOrder;
  hiddenSlices?: string[];
  onHiddenSlicesChange?: (slices: string[]) => void;
  showDataLabels?: boolean;
  centerLabel?: string;
  variant?: DonutVariant;
  format?: ChartValueFormatter;
  palette?: ChartPalette;
  colors?: Record<string, string>;
  echartOptions?: EchartOptionsOverride;
  onSelect?: (event: DonutSliceEvent) => void;
  renderCenter?: (props: DonutCenterProps) => React.ReactNode;
  renderTooltip?: (props: ChartTooltipSlotProps) => React.ReactNode;
}

export interface PercentageBarChartProps extends ChartBaseProps {
  data: Record<string, unknown>[];
  category: string;
  value: string;
  maxSlices?: number;
  order?: SliceOrder;
  hiddenSlices?: string[];
  onHiddenSlicesChange?: (slices: string[]) => void;
  format?: ChartValueFormatter;
  palette?: ChartPalette;
  colors?: Record<string, string>;
  onSelect?: (event: DonutSliceEvent) => void;
  renderTooltip?: (props: ChartTooltipSlotProps) => React.ReactNode;
}

export interface FunnelChartProps extends ChartBaseProps {
  data: Record<string, unknown>[];
  category: string;
  value: string;
  format?: ChartValueFormatter;
  palette?: ChartPalette;
  onSelect?: (event: FunnelStageEvent) => void;
  renderTooltip?: (props: ChartTooltipSlotProps) => React.ReactNode;
}

export interface HeatmapChartProps extends ChartBaseProps {
  data: Record<string, unknown>[];
  x: string;
  y: string;
  value: string;
  min?: number;
  max?: number;
  xAxis?: HeatmapAxisOptions;
  yAxis?: HeatmapAxisOptions;
  showDataLabels?: boolean;
  format?: ChartValueFormatter;
  palette?: HeatmapPalette;
  echartOptions?: EchartOptionsOverride;
  onSelect?: (event: HeatmapCellEvent) => void;
  renderTooltip?: (props: ChartTooltipSlotProps) => React.ReactNode;
}

export interface CalendarHeatmapChartProps extends ChartBaseProps {
  data: Record<string, unknown>[];
  date: string;
  value: string;
  start?: string | Date;
  end?: string | Date;
  weekStart?: CalendarHeatmapWeekStart;
  min?: number;
  max?: number;
  format?: ChartValueFormatter;
  palette?: HeatmapPalette;
  echartOptions?: EchartOptionsOverride;
  onSelect?: (event: CalendarHeatmapCellEvent) => void;
  renderTooltip?: (props: ChartTooltipSlotProps) => React.ReactNode;
}

export interface SankeyChartProps extends ChartBaseProps {
  data: Record<string, unknown>[];
  source: string;
  target: string;
  value: string;
  vertical?: boolean;
  nodeAlign?: SankeyNodeAlign;
  format?: ChartValueFormatter;
  palette?: ChartPalette;
  echartOptions?: EchartOptionsOverride;
  onSelect?: (event: SankeyLinkEvent) => void;
  renderTooltip?: (props: ChartTooltipSlotProps) => React.ReactNode;
}

export interface ScatterChartProps extends ChartBaseProps {
  data: Record<string, unknown>[];
  x: string;
  y: string;
  size?: string;
  splitBy?: string;
  hiddenSeries?: string[];
  onHiddenSeriesChange?: (series: string[]) => void;
  label?: string;
  showDataLabels?: boolean;
  xAxis?: ChartValueAxisOptions;
  yAxis?: ChartValueAxisOptions;
  palette?: ChartPalette;
  referenceLines?: ReferenceLine[];
  format?: ChartValueFormatter;
  echartOptions?: EchartOptionsOverride;
  onSelect?: (event: ScatterPointEvent) => void;
  renderTooltip?: (props: ChartTooltipSlotProps) => React.ReactNode;
}

export interface NumberCardSparkline {
  data: (number | null | undefined)[];
  type?: ChartMark;
  color?: string;
}

export interface NumberCardProgress {
  value: number;
  color?: string;
}

export interface NumberCardProps extends Omit<ChartBaseProps, 'subtitle'> {
  card?: boolean;
  title: string;
  value: number | string | null | undefined;
  color?: string;
  prefix?: string;
  suffix?: string;
  target?: number | string;
  delta?: number | null;
  deltaPrefix?: string;
  deltaSuffix?: string;
  deltaCaption?: string;
  negativeIsBetter?: boolean;
  format?: ChartValueFormatter;
  deltaFormat?: ChartValueFormatter;
  sparkline?: NumberCardSparkline;
  progress?: NumberCardProgress;
  renderCaption?: (props: { caption?: string }) => React.ReactNode;
}

export type NumberCardConfig = NumberCardProps;

export interface ChartCardProps {
  card?: boolean;
  dir?: ChartDir;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export interface ChartContainerProps {
  title?: string;
  subtitle?: string;
  yAxisTitle?: string;
  y2AxisTitle?: string;
  axisTitlePlacement?: AxisTitlePlacement;
  loading?: boolean;
  error?: string | null;
  empty?: boolean;
  centered?: boolean;
  dir?: ChartDir;
  className?: string;
  style?: React.CSSProperties;
  actions?: React.ReactNode;
  titleSuffix?: React.ReactNode;
  renderLoading?: () => React.ReactNode;
  renderError?: (error?: string | null) => React.ReactNode;
  renderEmpty?: () => React.ReactNode;
  legend?: React.ReactNode;
  children?: React.ReactNode;
}

export interface ChartLegendProps {
  items: ChartLegendItem[];
  onChange?: (name: string) => void;
  onHighlight?: (name: string | null) => void;
  className?: string;
  dir?: ChartDir;
}

export interface ChartTooltipProps {
  open: boolean;
  x: number;
  y: number;
  label?: string;
  items: ChartTooltipItem[];
  rows: Record<string, unknown>[];
  dir?: ChartDir;
  children?: React.ReactNode;
}
