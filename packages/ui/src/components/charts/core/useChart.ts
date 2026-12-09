/**
 * @file useChart.ts
 * @description React hook managing ECharts instance lifecycle, SVG rendering, and resize observation.
 *
 * @module components/charts/core/useChart
 */

import { useEffect, useRef, useState, useCallback, type RefObject } from 'react';
import { init, setPlatformAPI, use as echartsUse } from 'echarts/core';
import { SVGRenderer } from 'echarts/renderers';
import type { ECharts, EChartsCoreOption } from 'echarts/core';
import { debounce } from './debounce';
import { installTextMeasurer } from '../measureText';
import { prefersReducedMotion } from '../utils';

// SVG only: keeps text selectable and crisp at any DPI without paying for canvas bundle
echartsUse([SVGRenderer]);

export const registerChartModules = echartsUse;

export type ChartEventHandlers = Record<string, (params: unknown) => void>;

export interface UseChartArgs {
  container: RefObject<HTMLElement | null | undefined>;
  option: EChartsCoreOption | undefined;
  events?: ChartEventHandlers;
  onZrEvents?: ChartEventHandlers;
}

export interface UseChartReturn {
  chart: ECharts | undefined;
  dispatch: (payload: Record<string, unknown>) => void;
  resize: () => void;
  width: number;
  height: number;
}

const RESIZE_DEBOUNCE_MS = 100;
const RESIZE_ANIMATION_MS = 200;
const FONT_SETTLE_TIMEOUT_MS = 2000;

let fontsSettled = typeof document === 'undefined' || !document.fonts?.ready;
let settling: Promise<void> | undefined;

function whenFontsSettled(): Promise<void> {
  if (fontsSettled) return Promise.resolve();
  settling ||= Promise.race([
    document.fonts.ready.then(() => undefined),
    new Promise<void>((resolve) => setTimeout(resolve, FONT_SETTLE_TIMEOUT_MS)),
  ]).then(() => {
    fontsSettled = true;
  });
  return settling;
}

export function drawsSomething(option: EChartsCoreOption): boolean {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const series = (option as any)?.series;
  const list = Array.isArray(series) ? series : series ? [series] : [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return list.some((entry: any) => entry?.data?.length > 0);
}

export function useChart({
  container,
  option,
  events,
  onZrEvents,
}: UseChartArgs): UseChartReturn {
  const [chartInstance, setChartInstance] = useState<ECharts | undefined>();
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const drawnRef = useRef(false);
  const chartRef = useRef<ECharts | undefined>(undefined);
  const eventsRef = useRef(events);
  const onZrEventsRef = useRef(onZrEvents);

  eventsRef.current = events;
  onZrEventsRef.current = onZrEvents;

  const resize = useCallback(() => {
    const el = container.current;
    if (!el) return;
    const w = el.clientWidth ?? 0;
    const h = el.clientHeight ?? 0;
    setDimensions({ width: w, height: h });
    chartRef.current?.resize({
      animation: { duration: prefersReducedMotion() ? 0 : RESIZE_ANIMATION_MS },
    });
  }, [container]);

  // Chart initialization effect
  useEffect(() => {
    let unmounted = false;
    let resizeObserver: ResizeObserver | undefined;
    const debouncedResize = debounce(resize, RESIZE_DEBOUNCE_MS);

    function initChart() {
      const el = container.current;
      if (unmounted || chartRef.current || !el || !el.clientWidth || !el.clientHeight) {
        return;
      }
      if (!fontsSettled) {
        whenFontsSettled().then(initChart);
        return;
      }

      installTextMeasurer(setPlatformAPI);
      const instance = init(el, undefined, { renderer: 'svg' });
      chartRef.current = instance;
      setChartInstance(instance);
      setDimensions({ width: el.clientWidth, height: el.clientHeight });

      for (const [name, handler] of Object.entries(eventsRef.current ?? {})) {
        instance.on(name, handler);
      }
      for (const [name, handler] of Object.entries(onZrEventsRef.current ?? {})) {
        instance.getZr().on(name, handler);
      }
    }

    const el = container.current;
    if (el) {
      initChart();
      resizeObserver = new ResizeObserver(() => {
        if (chartRef.current) debouncedResize();
        else initChart();
      });
      resizeObserver.observe(el);
    }

    return () => {
      unmounted = true;
      debouncedResize.cancel();
      resizeObserver?.disconnect();
      chartRef.current?.dispose();
      chartRef.current = undefined;
      setChartInstance(undefined);
    };
  }, [container, resize]);

  // Set option effect
  useEffect(() => {
    const instance = chartRef.current;
    if (!instance || !option) return;

    instance.setOption(
      drawnRef.current ? { ...option, animationDuration: 0 } : option,
      { notMerge: true, lazyUpdate: true },
    );
    drawnRef.current = drawnRef.current || drawsSomething(option);
  }, [option]);

  const dispatch = useCallback((payload: Record<string, unknown>) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    chartRef.current?.dispatchAction(payload as any);
  }, []);

  return {
    chart: chartInstance,
    dispatch,
    resize,
    width: dimensions.width,
    height: dimensions.height,
  };
}
