/**
 * @file AnimatedRouteIcon.tsx
 * @description Proprietary animated icon representing Drug Routes of Administration (`routes`).
 */

import type { CSSProperties } from "react";
import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedRouteIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="routes" {...props}>
      <EloviraBrandDefs ids={ids} />

      <circle
        cx="8"
        cy="23.5"
        r="3"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.5"
      />
      <path
        d="M11 23.5h5.2a3.5 3.5 0 0 0 0-7h-.4a3.5 3.5 0 0 1 0-7h6.4"
        className="elv-part-stroke-draw"
        style={{ "--elv-dash": 26 } as CSSProperties}
        stroke="var(--elv-icon-stroke-blue, #2563eb)"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      <g className="elv-part-float">
        <path
          d="M21 6.2l4.8 3.3-4.8 3.3V6.2Z"
          className="elv-part-active-halo"
          fill={`url(#${ids.teal})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
