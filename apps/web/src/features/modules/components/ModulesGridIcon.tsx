/**
 * @fileoverview 3x3 App-Switcher Grid Icon for Enterprise Header & Modules Drawer
 * @module features/modules/components/ModulesGridIcon
 */

import { cn } from '@/lib/utils';

interface ModulesGridIconProps {
  className?: string;
}

const DOT_COORDS: ReadonlyArray<{ cx: number; cy: number; accent: boolean }> = [
  { cx: 5, cy: 5, accent: false },
  { cx: 12, cy: 5, accent: false },
  { cx: 19, cy: 5, accent: false },
  { cx: 5, cy: 12, accent: true },
  { cx: 12, cy: 12, accent: true },
  { cx: 19, cy: 12, accent: false },
  { cx: 5, cy: 19, accent: false },
  { cx: 12, cy: 19, accent: true },
  { cx: 19, cy: 19, accent: false },
];

/** Renders a crisp 3x3 dot-grid app-switcher glyph matching enterprise clinic header chrome. */
export function ModulesGridIcon({ className }: ModulesGridIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn('h-4 w-4 shrink-0', className)}
    >
      {DOT_COORDS.map(({ cx, cy, accent }) => (
        <circle
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          r={2.15}
          className={accent ? 'fill-primary' : 'fill-current opacity-85'}
        />
      ))}
    </svg>
  );
}
