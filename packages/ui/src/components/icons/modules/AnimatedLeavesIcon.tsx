/**
 * @file AnimatedLeavesIcon.tsx
 * @description Proprietary animated icon representing Employee Leaves & Time Off (`leaves`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedLeavesIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="leaves" {...props}>
      <EloviraBrandDefs ids={ids} />

      <rect
        x="4.8"
        y="6.4"
        width="22.4"
        height="20.4"
        rx="3.4"
        fill="var(--elv-icon-paper, #ffffff)"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />
      <path
        d="M4.8 10.6a3.4 3.4 0 0 1 3.4-3.4h15.6a3.4 3.4 0 0 1 3.4 3.4v2H4.8v-2Z"
        fill={`url(#${ids.indigo})`}
      />
      <path
        d="M10.8 4.4v3.2M21.2 4.4v3.2"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <g className="elv-part-float">
        <path
          d="M10.8 22.8c.5-4.4 3.8-7.4 9.6-7.4-.5 5.4-3.4 8-8.2 8"
          fill={`url(#${ids.teal})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M11 23l5.8-4.5"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.45"
          strokeLinecap="round"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
