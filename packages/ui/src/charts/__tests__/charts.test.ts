/**
 * @file charts.test.ts
 * @description Unit tests for chart option builders, mathematics, color ramps, and sparkline algorithms.
 */

import { describe, it, expect } from 'vitest';
import {
  buildDonutChartOption,
  buildHeatmapMatrix,
  buildHeatmapOption,
  buildCalendarHeatmapGrid,
  buildCalendarHeatmapOption,
  buildSankeyGraph,
  buildSankeyOption,
  buildScatterSeries,
  buildScatterOption,
  formatCardValue,
  formatCardDelta,
  deltaTone,
  deltaDirection,
  sparklinePoints,
  sparklineBars,
  sparklineLinePath,
  sparklineAreaPath,
  paletteColors,
  DEFAULT_PALETTE,
} from '../index';
import { oklchCssToSrgb, interpolateRamp } from '../colorMath';
import type { ChartTokens } from '../tokens';

const mockTokens: ChartTokens = {
  categorical: [
    '#2563eb',
    '#16a34a',
    '#d97706',
    '#dc2626',
    '#9333ea',
    '#0891b2',
    '#ea580c',
    '#4f46e5',
    '#059669',
    '#65a30d',
  ],
  sequential: ['#eff6ff', '#bfdbfe', '#60a5fa', '#2563eb', '#1e40af'],
  diverging: ['#2563eb', '#bfdbfe', '#f8fafc', '#fed7aa', '#ea580c'],
  axisLabel: '#64748b',
  axisTitle: '#475569',
  axisLine: '#cbd5e1',
  gridline: '#e2e8f0',
  dataLabel: '#1e293b',
  insideLabel: '#ffffff',
  backdrop: '#ffffff',
};

describe('ECharts Library Port Tests', () => {
  describe('Color Math and Tokens', () => {
    it('converts OKLCH to sRGB properly', () => {
      const srgb = oklchCssToSrgb('oklch(0.6 0.15 250)');
      expect(srgb).toMatch(/^#[0-9a-f]{6}$/i);
    });

    it('interpolates multi-stop color ramps smoothly', () => {
      const stops = ['#000000', '#ffffff'];
      const mid = interpolateRamp(stops, 0.5);
      expect(mid).toMatch(/^#[0-9a-f]{6}$/i);
    });

    it('resolves palette colors from sequential ramps', () => {
      const colors = paletteColors('sequential', mockTokens, 3);
      expect(colors).toHaveLength(3);
    });

    it('has a valid default palette', () => {
      expect(DEFAULT_PALETTE).toBe('categorical');
    });
  });

  describe('Donut Chart Options Builder', () => {
    it('builds valid ECharts option with visible slices', () => {
      const option = buildDonutChartOption(
        {
          data: [
            { dept: 'Cardiology', count: 120 },
            { dept: 'Neurology', count: 80 },
            { dept: 'Orthopedics', count: 40 },
          ],
          categoryColumn: 'dept',
          valueColumn: 'count',
        },
        { tokens: mockTokens, hiddenSlices: [] },
      );

      expect(option).toBeDefined();
      const series = option.series as { data: { name: string; value: number }[] }[];
      expect(series).toBeDefined();
      expect(series[0].data).toHaveLength(3);
      expect(series[0].data[0].name).toBe('Cardiology');
      expect(series[0].data[0].value).toBe(120);
    });
  });

  describe('Heatmap Chart Option Builder', () => {
    const heatmapData = [
      { day: 'Mon', hour: '9am', load: 15 },
      { day: 'Mon', hour: '10am', load: 35 },
      { day: 'Tue', hour: '9am', load: 20 },
    ];

    it('computes 2D matrix cells correctly', () => {
      const matrix = buildHeatmapMatrix(
        {
          data: heatmapData,
          xColumn: 'hour',
          yColumn: 'day',
          valueColumn: 'load',
        },
        mockTokens,
      );

      expect(matrix.cells).toHaveLength(3);
      expect(matrix.min).toBe(0);
      expect(matrix.max).toBe(35);
    });

    it('builds valid ECharts option with continuous visual map', () => {
      const option = buildHeatmapOption(
        {
          data: heatmapData,
          xColumn: 'hour',
          yColumn: 'day',
          valueColumn: 'load',
        },
        { tokens: mockTokens },
      );

      expect(option.visualMap).toBeDefined();
      expect(option.xAxis).toBeDefined();
      expect(option.yAxis).toBeDefined();
    });
  });

  describe('Calendar Heatmap Option Builder', () => {
    const calendarData = [
      { date: '2024-01-15', surgeries: 5 },
      { date: '2024-01-16', surgeries: 12 },
      { date: '2024-02-01', surgeries: 8 },
    ];

    it('computes multi-band grid structure', () => {
      const grid = buildCalendarHeatmapGrid(
        {
          data: calendarData,
          dateColumn: 'date',
          valueColumn: 'surgeries',
        },
        mockTokens,
      );

      expect(grid).toBeDefined();
      expect(grid?.bands.length).toBeGreaterThan(0);
      expect(grid?.cells).toHaveLength(3);
    });

    it('builds calendar heatmap option with calendar component', () => {
      const grid = buildCalendarHeatmapGrid(
        {
          data: calendarData,
          dateColumn: 'date',
          valueColumn: 'surgeries',
        },
        mockTokens,
      );

      const option = buildCalendarHeatmapOption(
        {
          data: calendarData,
          dateColumn: 'date',
          valueColumn: 'surgeries',
        },
        { tokens: mockTokens, width: 800, height: 200 },
        grid,
      );

      expect(option.calendar).toBeDefined();
      expect(option.series).toBeDefined();
    });
  });

  describe('Sankey Diagram Option Builder', () => {
    const flowData = [
      { src: 'Emergency', dst: 'ICU', patients: 45 },
      { src: 'Emergency', dst: 'Ward', patients: 85 },
      { src: 'OPD', dst: 'Pharmacy', patients: 150 },
    ];

    it('builds directional graph with unique nodes and weighted links', () => {
      const graph = buildSankeyGraph(
        {
          data: flowData,
          sourceColumn: 'src',
          targetColumn: 'dst',
          valueColumn: 'patients',
        },
        { tokens: mockTokens },
      );

      expect(graph.nodes.length).toBe(5);
      expect(graph.links).toHaveLength(3);
    });

    it('builds valid Sankey series option', () => {
      const option = buildSankeyOption(
        {
          data: flowData,
          sourceColumn: 'src',
          targetColumn: 'dst',
          valueColumn: 'patients',
        },
        { tokens: mockTokens },
      );

      expect(option.series).toBeDefined();
      const series = (option.series as { type: string }[])[0];
      expect(series.type).toBe('sankey');
    });
  });

  describe('Scatter & Bubble Chart Option Builder', () => {
    const patientData = [
      { bmi: 24.5, bloodPressure: 120, age: 35, category: 'Group A' },
      { bmi: 29.2, bloodPressure: 145, age: 58, category: 'Group B' },
    ];

    it('builds scatter series partitioned by splitBy column', () => {
      const series = buildScatterSeries(
        {
          data: patientData,
          xColumn: 'bmi',
          yColumn: 'bloodPressure',
          sizeColumn: 'age',
          splitByColumn: 'category',
        },
        mockTokens,
      );

      expect(series).toHaveLength(2);
      expect(series[0].points).toHaveLength(1);
    });

    it('builds scatter option with dual numerical axes', () => {
      const option = buildScatterOption(
        {
          data: patientData,
          xColumn: 'bmi',
          yColumn: 'bloodPressure',
        },
        { tokens: mockTokens },
      );

      expect(option.xAxis).toBeDefined();
      expect(option.yAxis).toBeDefined();
      expect(option.series).toBeDefined();
    });
  });

  describe('NumberCard & Sparkline Algorithms', () => {
    it('formats card values with custom prefixes and suffixes', () => {
      const formatted = formatCardValue(
        { prefix: '$', suffix: ' USD' },
        1250000,
      );
      expect(formatted).toBe('$1,250,000 USD');
    });

    it('computes delta direction and tones correctly', () => {
      expect(deltaDirection({ delta: 15.5 })).toBe('up');
      expect(deltaDirection({ delta: -4.2 })).toBe('down');
      expect(deltaDirection({ delta: 0 })).toBe('flat');

      expect(deltaTone({ delta: 10, negativeIsBetter: false })).toBe('positive');
      expect(deltaTone({ delta: -10, negativeIsBetter: false })).toBe('negative');
      expect(deltaTone({ delta: -10, negativeIsBetter: true })).toBe('positive');
    });

    it('generates normalized SVG sparkline coordinates and SVG paths', () => {
      const data = [10, 25, 18, 42, 35, 60];
      const pts = sparklinePoints(data, { width: 100, height: 100, inset: 3 });
      expect(pts).toHaveLength(6);

      const linePath = sparklineLinePath(pts);
      expect(linePath).toMatch(/^M/);

      const areaPath = sparklineAreaPath(pts, 100);
      expect(areaPath).toMatch(/^M.*Z$/);
    });

    it('generates proportional sparkline bars for histograms', () => {
      const data = [5, 15, 25, 10];
      const bars = sparklineBars(data, { width: 100, height: 100, inset: 3 });
      expect(bars).toHaveLength(4);
      expect(bars[0].width).toBeGreaterThan(0);
      expect(bars[2].height).toBeGreaterThan(bars[0].height);
    });
  });
});
