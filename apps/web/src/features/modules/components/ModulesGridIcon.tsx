/**
 * @fileoverview 3x3 App-Switcher Grid Icon for Enterprise Header & Modules Drawer
 * @module features/modules/components/ModulesGridIcon
 */

import { cn } from '@/lib/utils';

interface ModulesGridIconProps {
  className?: string;
  /** Header mode adapts dot contrast cleanly to custom topbar surfaces and hover inversion. */
  variant?: 'topbar' | 'drawer';
}

const DOT_COORDS: ReadonlyArray<{ cx: number; cy: number; accent: boolean; idx: number }> = [
  { cx: 5.5, cy: 5.5, accent: false, idx: 0 },
  { cx: 12, cy: 5.5, accent: false, idx: 1 },
  { cx: 18.5, cy: 5.5, accent: false, idx: 2 },
  { cx: 5.5, cy: 12, accent: true, idx: 3 },
  { cx: 12, cy: 12, accent: true, idx: 4 },
  { cx: 18.5, cy: 12, accent: false, idx: 5 },
  { cx: 5.5, cy: 18.5, accent: false, idx: 6 },
  { cx: 12, cy: 18.5, accent: true, idx: 7 },
  { cx: 18.5, cy: 18.5, accent: false, idx: 8 },
];

/** Renders a proportional 16px-aligned 3x3 dot-matrix glyph with subtle hover choreography. */
export function ModulesGridIcon({ className, variant = 'topbar' }: ModulesGridIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn('h-4 w-4 shrink-0', className)}
    >
      {DOT_COORDS.map(({ cx, cy, accent, idx }) => (
        <circle
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          r={1.85}
          style={{ transitionDelay: `${idx * 14}ms` }}
          className={cn(
            'transition-all duration-200 ease-out origin-center motion-reduce:transition-none',
            variant === 'drawer'
              ? accent
                ? 'fill-primary'
                : 'fill-current opacity-80'
              : accent
                ? 'fill-[var(--topbar-accent-icon)] group-hover:fill-current group-hover:scale-110'
                : 'fill-current opacity-85 group-hover:opacity-100',
          )}
        />
      ))}
    </svg>
  );
}
