/**
 * @file useDonutInteraction.ts
 * @description Interaction, keyboard navigation, and tooltip management for Donut charts.
 *
 * @module components/charts/useDonutInteraction
 */

import { useCallback, useMemo, useState, type RefObject } from 'react';
import { usePlotKeyboard } from './core/usePlotKeyboard';
import { useTooltipDismiss } from './core/useTooltipDismiss';
import { formatPercent } from './format';
import { sliceEvent, sliceTooltipItem } from './slices';
import { elementCenter, plotReading } from './utils';
import type { ChartTooltipItem, DonutSlice, DonutSliceEvent } from './types';

export function useDonutInteraction(options: {
  plotRef: RefObject<HTMLDivElement | null>;
  sliceByName: Map<string, DonutSlice>;
  visibleSlices: DonutSlice[];
  formatMeasure: (val: number) => string;
  onSelect?: (event: DonutSliceEvent) => void;
}) {
  const { plotRef, sliceByName, visibleSlices, formatMeasure, onSelect } = options;

  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState<string | null>(null);
  const [reading, setReading] = useState('');
  const [tooltip, setTooltip] = useState<{
    open: boolean;
    x: number;
    y: number;
    items: ChartTooltipItem[];
    rows: Record<string, unknown>[];
  }>({ open: false, x: 0, y: 0, items: [], rows: [] });

  const showTooltip = useCallback(
    (name: string) => {
      const slice = sliceByName.get(name);
      if (!slice) {
        setTooltip((prev) => ({ ...prev, open: false }));
        return;
      }
      setTooltip({
        open: true,
        x: pointer.x,
        y: pointer.y,
        items: [sliceTooltipItem(slice, formatMeasure)],
        rows: slice.rows,
      });
    },
    [formatMeasure, pointer.x, pointer.y, sliceByName],
  );

  const chartEvents = useMemo(
    () => ({
      mouseover: (params: unknown) => {
        const p = params as { name: string };
        setHovered(p.name);
        showTooltip(p.name);
      },
      mouseout: () => {
        setHovered(null);
        setTooltip((prev) => ({ ...prev, open: false }));
      },
      click: (params: unknown) => {
        const p = params as { name: string };
        const slice = sliceByName.get(p.name);
        if (slice) onSelect?.(sliceEvent(slice));
      },
    }),
    [onSelect, showTooltip, sliceByName],
  );

  const onZrEvents = useMemo(
    () => ({
      mousemove: (e: unknown) => {
        const me = e as { event?: MouseEvent };
        setPointer({ x: me.event?.clientX ?? 0, y: me.event?.clientY ?? 0 });
      },
      globalout: () => {
        setHovered(null);
        setTooltip((prev) => ({ ...prev, open: false }));
      },
    }),
    [],
  );

  useTooltipDismiss({
    plot: plotRef,
    data: visibleSlices,
    close: () => setTooltip((prev) => ({ ...prev, open: false })),
  });

  const readSlice = useCallback(
    (idx: number) => {
      const slice = visibleSlices[idx];
      if (!slice) return;
      const centerCoord = elementCenter(plotRef.current ?? undefined);
      if (centerCoord) setPointer({ x: centerCoord.x, y: centerCoord.y });
      setHovered(slice.name);
      showTooltip(slice.name);
      setReading(
        plotReading(undefined, [
          {
            label: slice.label,
            value: `${formatMeasure(slice.value)} ${formatPercent(slice.percent)}`,
          },
        ]),
      );
    },
    [formatMeasure, plotRef, showTooltip, visibleSlices],
  );

  const keyboard = usePlotKeyboard({
    marks: visibleSlices,
    key: (slice) => slice.name,
    move: readSlice,
    activate: (idx) => {
      const slice = visibleSlices[idx];
      if (slice) onSelect?.(sliceEvent(slice));
    },
    clear: () => {
      setHovered(null);
      setTooltip((prev) => ({ ...prev, open: false }));
      setReading('');
    },
  });

  return {
    pointer,
    hovered,
    setHovered,
    reading,
    tooltip,
    chartEvents,
    onZrEvents,
    keyboard,
  };
}
