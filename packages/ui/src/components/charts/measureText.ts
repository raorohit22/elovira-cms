/**
 * @file measureText.ts
 * @description Enterprise DOM-accurate text measuring for ECharts SVG rendering.
 *
 * Prevents axis label clipping by ensuring ZRender measures font advance in the
 * live DOM matching the rendered SVG typography.
 *
 * @module components/charts/measureText
 */

const DEFAULT_FONT = '12px sans-serif';
export const CHART_FONT_FAMILY = '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

export function chartFont(fontSize: number): string {
  return `${fontSize}px ${CHART_FONT_FAMILY}`;
}

const CACHE_LIMIT = 4000;
const cache = new Map<string, number>();

let element: HTMLElement | undefined;

function measuringElement(): HTMLElement {
  if (element?.isConnected) return element;
  element = document.createElement('div');
  const style = element.style;
  style.position = 'absolute';
  style.top = '-9999px';
  style.left = '-9999px';
  style.visibility = 'hidden';
  style.whiteSpace = 'pre';
  style.margin = '0';
  style.padding = '0';
  style.fontVariantNumeric = 'normal';
  document.body.appendChild(element);
  return element;
}

export function measureTextWidth(text: string, font?: string): number | null {
  if (typeof document === 'undefined') return null;

  const resolvedFont = font || DEFAULT_FONT;
  const key = `${resolvedFont} ${text}`;
  const cached = cache.get(key);
  if (cached !== undefined) return cached;

  const el = measuringElement();
  el.style.font = resolvedFont;
  el.style.fontVariantNumeric = 'normal';
  el.textContent = text;
  const width = Math.ceil(el.getBoundingClientRect().width);

  if (cache.size >= CACHE_LIMIT) cache.clear();
  cache.set(key, width);
  return width;
}

export type PlatformApiSetter = (api: {
  measureText: (text: string, font?: string) => { width: number };
}) => void;

let installed = false;

export function installTextMeasurer(setPlatformAPI: PlatformApiSetter): void {
  if (installed || typeof document === 'undefined') return;
  installed = true;
  setPlatformAPI({
    measureText: (text, font) => ({
      width: measureTextWidth(text ?? '', font) ?? 0,
    }),
  });
}

export function resetTextMeasurer(): void {
  cache.clear();
  element?.remove();
  element = undefined;
  installed = false;
}
