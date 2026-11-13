/**
 * Shared UI primitives (seed set).
 *
 * Deliberately tiny: no Radix/Tailwind dependencies at the package level yet.
 * These helpers are framework-agnostic and safe to use from any consumer.
 * Richer components (shadcn/ui, Radix) live in apps/web until a second
 * consumer proves the extraction worthwhile.
 */

/**
 * Merge class names, dropping falsy values. Used by design-system consumers.
 * Kept dependency-free (no clsx/tailwind-merge) so the package installs
 * nothing but React types.
 */
export function cn(...classes: Array<string | number | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

/**
 * A minimal labelled status badge payload. Pure data — rendering is left to
 * the consuming design system so tokens never diverge across surfaces.
 */
export interface StatusBadge {
  label: string;
  tone: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
}

/**
 * Format an ISO-8601 timestamp for display in a locale-neutral way.
 * Returns the input verbatim when parsing fails (never throws on bad data).
 */
export function formatTimestamp(iso: string | undefined, locale = 'en-US'): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d);
}
