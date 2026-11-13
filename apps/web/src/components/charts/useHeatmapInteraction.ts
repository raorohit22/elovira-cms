/**
 * @file useHeatmapInteraction.ts
 * @description Interaction, coordinate conversion, and keyboard navigation for Heatmap charts.
 *
 * @module components/charts/useHeatmapInteraction
 */

import { useCallback, useMemo, useState, type RefObject } from 'react';
import type { ECharts } from 'echarts/core';
import { usePlotKeyboard } from './core/usePlotKeyboard';
import { useTooltipDismiss } from './core/useTooltipDismiss';
import { formatLabel, formatValue } from './format';
import { heatmapCategoryLabel } from './heatmapOptions';
import { plotReading } from './utils';
import type {
  ChartTooltipItem,
  ChartValueFormatter,
  HeatmapAxisOptions,
  HeatmapCellEvent,
  HeatmapMatrix,
} from './types';

export function useHeatmapInteraction(options: {
  plotRef: RefObject<HTMLDivElement | null>;
  matrix: HeatmapMatrix;
  valueColumn: string;
  format?: ChartValueFormatter;
  xAxis?: HeatmapAxisOptions;
  yAxis?: HeatmapAxisOptions;
  onSelect?: (event: HeatmapCellEvent) => void;
  getChart: () => ECharts | undefined;
  dispatch: (action: Record<string, unknown>) => void;
}) {
  const {
    plotRef,
    matrix,
    valueColumn,
    format,
    xAxis,
    yAxis,
    onSelect,
    getChart,
    dispatch,
  } = options;

  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [reading, setReading] = useState('');
  const [xLabelRowHeight, setXLabelRowHeight] = useState(0);

  const [tooltip, setTooltip] = useState<{
    open: boolean;
    x: number;
    y: number;
    label?: string;
    items: ChartTooltipItem[];
    rows: Record<string, unknown>[];
  }>({ open: false, x: 0, y: 0, items: [], rows: [] });

  const measureXLabelRow = useCallback((chartInst: unknown) => {
    if (!chartInst) return;
    const model = chartInst as {
      getHeight?: () => number;
      getModel?: () => {
        getComponent?: (name: string, idx: number) => {
          coordinateSystem?: {
            getRect?: () => { y: number; height: number };
          };
        };
      };
    };
    const grid = model.getModel?.()?.getComponent?.('grid', 0)?.coordinateSystem?.getRect?.();
    if (!grid || !model.getHeight) return;

    const below = model.getHeight() - (grid.y + grid.height);
    if (Number.isFinite(below)) {
      setXLabelRowHeight((prev) => (Math.abs(below - prev) > 0.5 ? below : prev));
    }
  }, []);

  const printX = useCallback(
    (label: string) => heatmapCategoryLabel(xAxis?.format, matrix.xValues, label),
    [matrix.xValues, xAxis?.format],
  );

  const printY = useCallback(
    (label: string) => heatmapCategoryLabel(yAxis?.format, matrix.yValues, label),
    [matrix.yValues, yAxis?.format],
  );

  const showTooltip = useCallback(
    (dataIndex: number) => {
      const cell = matrix.cells[dataIndex];
      if (!cell) {
        setTooltip((prev) => ({ ...prev, open: false }));
        return;
      }

      setTooltip({
        open: true,
        x: pointer.x,
        y: pointer.y,
        label: `${printY(cell.y)} · ${printX(cell.x)}`,
        items: [
          {
            name: `${cell.yIndex}:${cell.xIndex}`,
            label: formatLabel(valueColumn),
            color: cell.color,
            value: cell.value,
            formattedValue: format ? format(cell.value) : formatValue(cell.value),
            kind: 'series',
          },
        ],
        rows: [cell.row],
      });
    },
    [format, matrix.cells, pointer.x, pointer.y, printX, printY, valueColumn],
  );

  const chartEvents = useMemo(
    () => ({
      finished: () => {
        measureXLabelRow(getChart());
      },
      mouseover: (params: unknown) => {
        const p = params as { dataIndex: number };
        showTooltip(p.dataIndex);
      },
      mouseout: () => setTooltip((prev) => ({ ...prev, open: false })),
      click: (params: unknown) => {
        const p = params as { dataIndex: number };
        const cell = matrix.cells[p.dataIndex];
        if (cell) {
          onSelect?.({
            x: cell.x,
            y: cell.y,
            value: cell.value,
            row: cell.row,
          });
        }
      },
    }),
    [getChart, matrix.cells, measureXLabelRow, onSelect, showTooltip],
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

  useTooltipDismiss({
    plot: plotRef,
    data: matrix.cells,
    close: () => setTooltip((prev) => ({ ...prev, open: false })),
  });

  const cellPoint = useCallback(
    (index: number) => {
      const el = plotRef.current;
      const cell = matrix.cells[index];
      const chart = getChart();
      if (!el || !cell || !chart) return undefined;
      const rect = el.getBoundingClientRect();
      const chartWithFinder = chart as unknown as {
        convertToPixel?: (finder: { seriesIndex: number }, pt: [number, number]) => number[];
      };
      const at = chartWithFinder.convertToPixel?.({ seriesIndex: 0 }, [cell.xIndex, cell.yIndex]);
      if (!at || at.some((n) => typeof n !== 'number' || Number.isNaN(n))) {
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      }
      return { x: rect.left + at[0], y: rect.top + at[1] };
    },
    [getChart, matrix.cells, plotRef],
  );

  const readCell = useCallback(
    (index: number) => {
      const cell = matrix.cells[index];
      if (!cell) return;
      const pt = cellPoint(index);
      if (pt) setPointer({ x: pt.x, y: pt.y });

      dispatch({ type: 'highlight', seriesIndex: 0, dataIndex: index });
      showTooltip(index);
      setReading(
        plotReading(`${printY(cell.y)} · ${printX(cell.x)}`, [
          {
            label: formatLabel(valueColumn),
            value: format ? format(cell.value) : formatValue(cell.value),
          },
        ]),
      );
    },
    [cellPoint, dispatch, format, matrix.cells, printX, printY, showTooltip, valueColumn],
  );

  const downplayCell = useCallback(
    (index: number | null) => {
      if (index === null) return;
      dispatch({ type: 'downplay', seriesIndex: 0, dataIndex: index });
    },
    [dispatch],
  );

  const keyboard = usePlotKeyboard({
    marks: matrix.cells,
    key: (cell) => `${cell.y}\u0000${cell.x}`,
    move: (index, previous) => {
      downplayCell(previous);
      readCell(index);
    },
    cross: (delta, curr, goTo) => {
      const from = matrix.cells[curr];
      if (!from) return;
      const next = matrix.cells.findIndex(
        (c) => c.xIndex === from.xIndex && c.yIndex === from.yIndex + delta,
      );
      if (next >= 0) goTo(next);
    },
    activate: (index) => {
      const cell = matrix.cells[index];
      if (cell) {
        onSelect?.({
          x: cell.x,
          y: cell.y,
          value: cell.value,
          row: cell.row,
        });
      }
    },
    clear: (previous) => {
      downplayCell(previous);
      setTooltip((prev) => ({ ...prev, open: false }));
      setReading('');
    },
  });

  return {
    pointer,
    tooltip,
    reading,
    xLabelRowHeight,
    measureXLabelRow,
    chartEvents,
    onZrEvents,
    keyboard,
  };
}
