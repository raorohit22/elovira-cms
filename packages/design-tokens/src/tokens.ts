/**
 * Canonical TypeScript design token scales and semantic tone definitions.
 * Synchronized with CSS custom properties in `@elovira/design-tokens/styles`.
 */

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const;

export const radius = {
  xs: '0.125rem',
  sm: '0.25rem',
  md: '0.5rem',
  lg: '0.75rem',
  xl: '1rem',
} as const;

export const statusTone = {
  success: 'emerald',
  warning: 'amber',
  danger: 'rose',
  info: 'sky',
  neutral: 'slate',
} as const;

export type StatusTone = keyof typeof statusTone;

/**
 * Semantic Tailwind token utility pairs matching `@elovira/design-tokens` CSS variables.
 */
export const semanticStatusClasses: Record<
  StatusTone,
  { container: string; dot: string }
> = {
  success: {
    container: 'bg-success-subtle text-success border-success/25',
    dot: 'bg-success',
  },
  warning: {
    container: 'bg-warning-subtle text-warning border-warning/25',
    dot: 'bg-warning',
  },
  danger: {
    container: 'bg-danger-subtle text-danger border-danger/25',
    dot: 'bg-danger',
  },
  info: {
    container: 'bg-info-subtle text-info border-info/25',
    dot: 'bg-info',
  },
  neutral: {
    container: 'bg-muted text-muted-foreground border-border',
    dot: 'bg-muted-foreground',
  },
};

const LABEL_TO_TONE: Record<string, StatusTone> = {
  completed: 'success',
  paid: 'success',
  active: 'success',
  confirmed: 'success',
  'checked out': 'success',
  checked_in: 'info',
  'checked in': 'warning',
  pending: 'info',
  schedule: 'info',
  scheduled: 'info',
  inprogress: 'neutral',
  'in progress': 'neutral',
  'partially paid': 'warning',
  warning: 'warning',
  onhold: 'danger',
  'on hold': 'danger',
  unpaid: 'danger',
  inactive: 'danger',
  cancelled: 'danger',
  no_show: 'danger',
  blocked: 'danger',
  suspended: 'danger',
  revoked: 'danger',
  critical: 'danger',
  high: 'danger',
  untrusted: 'danger',
  allowed: 'success',
  trusted: 'success',
  resolved: 'success',
  unblocked: 'info',
  expired: 'neutral',
  locked: 'warning',
  medium: 'warning',
  investigating: 'warning',
  open: 'danger',
  low: 'info',
  informational: 'neutral',
  false_positive: 'neutral',
};

/**
 * Maps any clinical/operational status label onto a canonical `StatusTone`.
 */
export function resolveStatusTone(label: string): StatusTone {
  return LABEL_TO_TONE[label.trim().toLowerCase()] ?? 'neutral';
}
