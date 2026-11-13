/**
 * @file utils.ts
 * @description Enterprise Chart Utility Functions and Accessibility Helpers.
 *
 * Implements:
 * - Recursive deep object merging for echartOptions override escapes.
 * - ARIA labels and live region screen reader announcements.
 * - Directionality (LTR / RTL) and locale detection.
 * - Motion preferences and coordinate utilities.
 *
 * @module components/charts/utils
 */

export const OTHERS_KEY = '__others__';
export const OTHERS_LABEL = 'Others';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Deep-merges override options into base ECharts configurations.
 * Note: Arrays are replaced rather than index-merged to preserve integrity.
 */
export function mergeDeep<T extends Record<string, unknown>>(
  target: T,
  ...sources: (Record<string, unknown> | undefined)[]
): T {
  const output: Record<string, unknown> = { ...target };

  for (const source of sources) {
    if (!isPlainObject(source)) continue;
    for (const key of Object.keys(source)) {
      const value = source[key];
      output[key] =
        isPlainObject(value) && isPlainObject(output[key])
          ? mergeDeep(output[key] as Record<string, unknown>, value)
          : value;
    }
  }

  return output as T;
}

export function chartAriaLabel(title?: string, subtitle?: string): string {
  return [title, subtitle].filter(Boolean).join(', ') || 'Chart visualization';
}

export function plotReading(
  label: string | undefined,
  readings: { label: string; value: string }[],
): string {
  const body = readings
    .map((reading) => `${reading.label} ${reading.value}`)
    .join(', ');
  return [label, body].filter(Boolean).join(': ');
}

export function markName(value: unknown): string | number | undefined {
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'string' || typeof value === 'number') return value;
  return value === null || value === undefined ? undefined : String(value);
}

export function elementCenter(el: HTMLElement | undefined): { x: number; y: number } | undefined {
  if (!el) return undefined;
  const rect = el.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

export function prefersReducedMotion(): boolean {
  return Boolean(
    typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  );
}

type AttributeListener = () => void;
const listeners = new Set<AttributeListener>();
let observer: MutationObserver | undefined;

function ensureObserver() {
  if (typeof document === 'undefined' || observer || typeof MutationObserver === 'undefined') return;
  observer = new MutationObserver(() => {
    listeners.forEach((listener) => listener());
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['dir', 'lang', 'data-theme', 'class'],
  });
}

export function subscribeDocumentAttributes(listener: AttributeListener): () => void {
  ensureObserver();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function documentDir(): 'ltr' | 'rtl' {
  if (typeof document === 'undefined') return 'ltr';
  return document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';
}

export function documentLocale(): string {
  if (typeof document === 'undefined') return 'en-US';
  const lang = document.documentElement.lang;
  if (!lang) return 'en-US';
  try {
    Intl.getCanonicalLocales(lang);
    return lang;
  } catch {
    return 'en-US';
  }
}
