/**
 * Shared design tokens.
 *
 * These are the canonical, app-agnostic values that both apps/web and any
 * future surface import. Color/spacing tokens mirror the CSS custom properties
 * the web app defines (see apps/web/src/index.css, Tailwind v4 @theme). If the
 * two ever diverge, this module is the source of truth for JS consumers.
 */

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const;

export type SpacingKey = keyof typeof spacing;

/**
 * Logical status tones used across dashboards. Kept as semantic names, not
 * raw hex, so a re-theme is a one-line change here.
 */
export const statusTone = {
  success: 'success',
  warning: 'warning',
  danger: 'danger',
  info: 'info',
  neutral: 'neutral',
} as const;

export type StatusTone = (typeof statusTone)[keyof typeof statusTone];
