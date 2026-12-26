/**
 * @file AnimatedInsightsIcon.tsx
 * @description Proprietary animated icon representing Clinical Decision Insights & Pulse Analytics (`insights`).
 */

import type { CSSProperties } from "react";
import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedInsightsIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="insights" {...props}>
      <EloviraBrandDefs ids={ids} />

      <rect
        x="4.8"
        y="4.8"
        width="22.4"
        height="22.4"
        rx="5.5"
        className="elv-part-active-halo"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />
      <path
        d="M16 8.6l2 5.4 5.4 2-5.4 2-2 5.4-2-5.4-5.4-2 5.4-2 2-5.4Z"
        className="elv-part-pulse"
        fill="var(--elv-icon-on-accent, #ffffff)"
      />
      <path
        d="M8.6 9.8a9 9 0 0 1 13.8-1"
        className="elv-part-stroke-draw"
        style={{ "--elv-dash": 18 } as CSSProperties}
        stroke="var(--elv-icon-accent-glow, #99f6e4)"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
    </EloviraSvgCanvas>
  );
}
