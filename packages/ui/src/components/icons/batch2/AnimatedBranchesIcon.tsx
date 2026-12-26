/**
 * @file AnimatedBranchesIcon.tsx
 * @description Proprietary animated icon representing Clinic Locations & Branches (`branches`).
 * Floating clinical facility pin hovering above a location ring base.
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG medical facility pin hovering smoothly above a branch ring indicator. */
export function AnimatedBranchesIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="branches" {...props}>
      <EloviraBrandDefs ids={ids} />

      <ellipse
        cx="16"
        cy="25.5"
        rx="8.2"
        ry="2.2"
        fill={`url(#${ids.surface})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.45"
      />

      <g className="elv-part-float">
        <path
          d="M16 4.5a7.3 7.3 0 0 0-7.3 7.3c0 5.3 7.3 12 7.3 12s7.3-6.7 7.3-12A7.3 7.3 0 0 0 16 4.5Z"
          className="elv-part-active-halo"
          fill={`url(#${ids.blue})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <circle
          cx="16"
          cy="11.6"
          r="3.8"
          fill="var(--elv-icon-paper, #ffffff)"
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.35"
        />
        <path
          d="M16 9.8v3.6M14.2 11.6h3.6"
          className="elv-part-pulse"
          stroke="var(--elv-icon-stroke-teal, #0d9488)"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
