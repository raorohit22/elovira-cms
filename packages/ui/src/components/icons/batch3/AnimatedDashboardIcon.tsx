/**
 * @file AnimatedDashboardIcon.tsx
 * @description Proprietary animated icon representing Unified Overview Dashboard (`dashboard`).
 * Four-quadrant command layout with an elevating Royal Blue live KPI widget tile.
 */

import type { CSSProperties } from "react";
import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG bento workspace dashboard with rising KPI widget and pulse dot. */
export function AnimatedDashboardIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="dashboard" {...props}>
      <EloviraBrandDefs ids={ids} />

      <rect
        x="5"
        y="5.2"
        width="9.5"
        height="11.5"
        rx="2.6"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.65"
      />
      <path
        d="M7.6 10.6h4.4"
        stroke="var(--elv-icon-on-accent, #ffffff)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      <rect
        x="5"
        y="19"
        width="9.5"
        height="7.8"
        rx="2.4"
        fill={`url(#${ids.surface})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.65"
      />

      <rect
        x="17"
        y="15.2"
        width="10"
        height="11.6"
        rx="2.6"
        fill={`url(#${ids.surface})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.65"
      />
      <path
        d="M19.4 21.8l2.2-2.2 2.8 1.4"
        className="elv-part-stroke-draw"
        style={{ "--elv-dash": 10 } as CSSProperties}
        stroke="var(--elv-icon-stroke-teal, #0d9488)"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Elevated live KPI quadrant */}
      <g className="elv-part-float">
        <rect
          x="17"
          y="5.2"
          width="10"
          height="7.8"
          rx="2.4"
          className="elv-part-active-halo"
          fill={`url(#${ids.blue})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.65"
        />
        <circle
          cx="22"
          cy="9.1"
          r="1.4"
          className="elv-part-pulse"
          fill="var(--elv-icon-accent-glow, #99f6e4)"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
