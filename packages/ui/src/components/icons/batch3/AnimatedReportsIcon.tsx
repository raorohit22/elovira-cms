/**
 * @file AnimatedReportsIcon.tsx
 * @description Proprietary animated icon representing MIS Reports & Analytics (`reports`).
 * Analytics report sheet displaying staggered vertical columns and a drawing trend line.
 */

import type { CSSProperties } from "react";
import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG MIS analytics report card with staggered bars and drawing trend curve. */
export function AnimatedReportsIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="reports" {...props}>
      <EloviraBrandDefs ids={ids} />

      <rect
        x="5.5"
        y="4.8"
        width="21"
        height="22.4"
        rx="3.4"
        fill="var(--elv-icon-paper, #ffffff)"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />

      {/* Trend line across upper half */}
      <path
        d="M9 12.8l4.2-3.4 3.4 2.1 5.6-4"
        className="elv-part-stroke-draw"
        style={{ "--elv-dash": 22 } as CSSProperties}
        stroke="var(--elv-icon-stroke-blue, #2563eb)"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Staggered vertical metric bars */}
      <rect
        x="9.2"
        y="18.6"
        width="3.2"
        height="5.2"
        rx="1.1"
        className="elv-part-stagger-1"
        fill={`url(#${ids.indigo})`}
      />
      <rect
        x="14.4"
        y="15.8"
        width="3.2"
        height="8"
        rx="1.1"
        className="elv-part-stagger-2"
        fill={`url(#${ids.blue})`}
      />
      <rect
        x="19.6"
        y="14"
        width="3.2"
        height="9.8"
        rx="1.1"
        className="elv-part-stagger-3"
        fill={`url(#${ids.teal})`}
      />
    </EloviraSvgCanvas>
  );
}
