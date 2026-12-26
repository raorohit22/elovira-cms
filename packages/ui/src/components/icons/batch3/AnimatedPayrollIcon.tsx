/**
 * @file AnimatedPayrollIcon.tsx
 * @description Proprietary animated icon representing HR & Payroll (`payroll`).
 * Staff profile card combined with a floating compensation coin seal.
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG employee payroll emblem with floating currency seal. */
export function AnimatedPayrollIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="payroll" {...props}>
      <EloviraBrandDefs ids={ids} />

      <circle
        cx="12.2"
        cy="11.2"
        r="3.6"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.7"
      />
      <path
        d="M5.5 24.8c0-3.5 2.9-5.8 6.7-5.8 1.5 0 2.9.4 4.1 1"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
        strokeLinecap="round"
      />

      {/* Compensation seal badge */}
      <g className="elv-part-float">
        <circle
          cx="21.8"
          cy="20.6"
          r="5.6"
          className="elv-part-active-halo"
          fill={`url(#${ids.teal})`}
          stroke="var(--elv-icon-cutout-border, #ffffff)"
          strokeWidth="1.45"
        />
        <path
          d="M21.8 17.5v6.2M20 19h2.8a1.2 1.2 0 0 1 0 2.4h-2.1a1.2 1.2 0 0 0 0 2.4h2.9"
          className="elv-part-pulse"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
