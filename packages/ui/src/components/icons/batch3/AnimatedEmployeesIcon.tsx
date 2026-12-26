/**
 * @file AnimatedEmployeesIcon.tsx
 * @description Proprietary animated icon representing Clinic Staff & Workforce (`employees`).
 * Layered team members elevating slightly around the central staff lead.
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG clinical team silhouette with staggered lead member hover float. */
export function AnimatedEmployeesIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="employees" {...props}>
      <EloviraBrandDefs ids={ids} />

      {/* Supporting flanking team members */}
      <g className="elv-part-stagger-2">
        <circle
          cx="8.5"
          cy="13"
          r="2.6"
          fill={`url(#${ids.surface})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.5"
        />
        <path
          d="M4.5 23.5c0-2.6 1.7-4.3 4-4.3"
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <circle
          cx="23.5"
          cy="13"
          r="2.6"
          fill={`url(#${ids.surface})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.5"
        />
        <path
          d="M27.5 23.5c0-2.6-1.7-4.3-4-4.3"
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </g>

      {/* Primary foreground team lead */}
      <g className="elv-part-float">
        <circle
          cx="16"
          cy="10.8"
          r="3.7"
          className="elv-part-active-halo"
          fill={`url(#${ids.blue})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.75"
        />
        <path
          d="M9.6 25.2c0-3.4 2.8-5.6 6.4-5.6s6.4 2.2 6.4 5.6"
          fill={`url(#${ids.indigo})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
