/**
 * @file tokens.ts
 * @description Enterprise ECharts Design System Token Resolver & Theme Sync.
 *
 * Implements:
 * - Real-time `--chart-*` CSS variable resolution into concrete sRGB values for ECharts SVG/Canvas.
 * - Reactive `useChartTokens` hook synchronizing across theme toggles.
 * - CSS `var()` interpolation for chart option structures.
 *
 * @module components/charts/tokens
 */

import { useState, useEffect, useMemo, type RefObject } from 'react';
import { oklchCssToSrgb } from './colorMath';
import { subscribeDocumentAttributes } from './utils';
import {
  CHART_CATEGORICAL_LENGTH,
  CHART_SEQUENTIAL_LENGTH,
  CHART_DIVERGING_LENGTH,
  LIGHT_CATEGORICAL,
  LIGHT_SEQUENTIAL,
  LIGHT_DIVERGING,
  DARK_CATEGORICAL,
  DARK_SEQUENTIAL,
  DARK_DIVERGING,
} from './palette';

export interface ChartTokens {
  categorical: string[];
  sequential: string[];
  diverging: string[];
  axisLabel: string;
  axisTitle: string;
  axisLine: string;
  gridline: string;
  dataLabel: string;
  insideLabel: string;
  backdrop: string;
}

export function getIsDark(): boolean {
  if (typeof document === 'undefined') return false;
  const root = document.documentElement;
  return (
    root.getAttribute('data-theme') === 'dark' ||
    root.getAttribute('data-bs-theme') === 'dark' ||
    root.classList.contains('dark') ||
    (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches)
  );
}

function backdropColor(el: HTMLElement | null | undefined): string {
  if (typeof document === 'undefined') return '#ffffff';
  let node: HTMLElement | null = el ?? document.documentElement;
  while (node) {
    const background = getComputedStyle(node).backgroundColor;
    if (background && background !== 'transparent' && !/[,/]\s*0\s*\)$/.test(background)) {
      return background;
    }
    node = node.parentElement;
  }
  return '';
}

export function resolveChartTokens(el?: HTMLElement | null): ChartTokens {
  const isDark = getIsDark();
  const scheme = isDark ? 'dark' : 'light';

  const fallbacks = {
    light: {
      categorical: LIGHT_CATEGORICAL,
      sequential: LIGHT_SEQUENTIAL,
      diverging: LIGHT_DIVERGING,
      axisLabel: '#64748b',
      axisTitle: '#334155',
      axisLine: '#cbd5e1',
      gridline: '#e2e8f0',
      dataLabel: '#475569',
      insideLabel: '#0f172a',
      backdrop: '#ffffff',
    },
    dark: {
      categorical: DARK_CATEGORICAL,
      sequential: DARK_SEQUENTIAL,
      diverging: DARK_DIVERGING,
      axisLabel: '#94a3b8',
      axisTitle: '#cbd5e1',
      axisLine: '#334155',
      gridline: '#1e293b',
      dataLabel: '#94a3b8',
      insideLabel: '#f8fafc',
      backdrop: '#0f172a',
    },
  }[scheme];

  if (typeof window === 'undefined' || typeof getComputedStyle !== 'function') {
    return fallbacks;
  }

  const styles = getComputedStyle(el ?? document.documentElement);
  const read = (name: string) => styles.getPropertyValue(name).trim();

  const readRamp = (prefix: string, length: number) => {
    const ramp: string[] = [];
    for (let i = 1; i <= length; i++) {
      const value = read(`${prefix}${i}`);
      if (value) ramp.push(value);
    }
    return ramp;
  };

  const categorical = readRamp('--chart-categorical-', CHART_CATEGORICAL_LENGTH);
  const sequential = readRamp('--chart-sequential-', CHART_SEQUENTIAL_LENGTH);
  const diverging = readRamp('--chart-diverging-', CHART_DIVERGING_LENGTH);

  return {
    categorical: categorical.length ? categorical : fallbacks.categorical,
    sequential: sequential.length ? sequential : fallbacks.sequential,
    diverging: diverging.length ? diverging : fallbacks.diverging,
    axisLabel: read('--chart-axis-label') || read('--ink-gray-5') || fallbacks.axisLabel,
    axisTitle: read('--chart-axis-title') || read('--ink-gray-7') || fallbacks.axisTitle,
    axisLine: read('--chart-axis-line') || fallbacks.axisLine,
    gridline: read('--chart-gridline') || fallbacks.gridline,
    dataLabel: read('--chart-data-label') || read('--ink-gray-6') || fallbacks.dataLabel,
    insideLabel: read('--chart-inside-label') || fallbacks.insideLabel,
    backdrop: read('--chart-backdrop') || backdropColor(el) || fallbacks.backdrop,
  };
}

export function resolveCssVariables<T>(value: T, el?: Element | null): T {
  if (!el || typeof getComputedStyle !== 'function') return value;
  let styles: CSSStyleDeclaration | undefined;
  const read = (name: string) =>
    (styles ??= getComputedStyle(el)).getPropertyValue(name).trim();

  return mapStrings(value, (text) =>
    text.includes('var(') ? substituteVariables(text, read) : text,
  ) as T;
}

function substituteVariables(text: string, read: (name: string) => string): string {
  const head = /var\(\s*(--[\w-]+)\s*([,)])/g;
  let out = '';
  let copied = 0;
  for (let match; (match = head.exec(text)); ) {
    let end = match.index + match[0].length;
    let fallback = '';
    if (match[2] === ',') {
      const close = closingParen(text, end);
      if (close === -1) break;
      fallback = substituteVariables(text.slice(end, close), read).trim();
      end = close + 1;
    }
    const value = read(match[1]) || fallback;
    out +=
      text.slice(copied, match.index) +
      (value ? (oklchCssToSrgb(value) ?? value) : text.slice(match.index, end));
    copied = head.lastIndex = end;
  }
  return out + text.slice(copied);
}

function closingParen(text: string, from: number): number {
  let depth = 1;
  for (let i = from; i < text.length; i++) {
    if (text[i] === '(') depth++;
    else if (text[i] === ')' && --depth === 0) return i;
  }
  return -1;
}

function mapStrings(value: unknown, map: (text: string) => string): unknown {
  if (typeof value === 'string') return map(value);
  if (Array.isArray(value)) {
    const next = value.map((item) => mapStrings(item, map));
    return next.some((item, index) => item !== value[index]) ? next : value;
  }
  if (!value || typeof value !== 'object') return value;
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) return value;
  let next: Record<string, unknown> | undefined;
  const record = value as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    const mapped = mapStrings(record[key], map);
    if (mapped === record[key]) continue;
    next = { ...(next ?? record), [key]: mapped };
  }
  return next ?? value;
}

/** React hook resolving tokens and updating on theme changes */
export function useChartTokens(elRef?: RefObject<HTMLElement | null | undefined>): {
  tokens: ChartTokens;
} {
  const [, setVersion] = useState(0);

  useEffect(() => {
    return subscribeDocumentAttributes(() => {
      setVersion((v) => v + 1);
    });
  }, []);

  const tokens = useMemo(() => {
    return resolveChartTokens(elRef?.current);
  }, [elRef]);

  return { tokens };
}

/** React hook resolving CSS variables inside chart configs */
export function useResolvedConfig<C extends { data?: unknown }>(
  config: C,
  elRef?: RefObject<HTMLElement | null | undefined>,
): C {
  const [, setVersion] = useState(0);

  useEffect(() => {
    return subscribeDocumentAttributes(() => {
      setVersion((v) => v + 1);
    });
  }, []);

  return useMemo(() => {
    const { data, ...rest } = config;
    return { ...resolveCssVariables(rest, elRef?.current), data } as C;
  }, [config, elRef]);
}

// Re-export palette utilities
export * from './palette';
