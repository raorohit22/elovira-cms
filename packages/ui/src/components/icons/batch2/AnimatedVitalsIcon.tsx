/**
 * @file AnimatedVitalsIcon.tsx
 * @description Proprietary animated icon representing Patient Vitals Monitoring (`vitals`).
 * Layered clinical heart with double-beat pulse and live ECG trace draw on hover.
 */

import type { CSSProperties } from "react";
import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG heart monitor with animated QRS trace and subtle heartbeat rhythm. */
export function AnimatedVitalsIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="vitals" {...props}>
      <EloviraBrandDefs ids={ids} />

      <circle
        cx="16"
        cy="16"
        r="12"
        className="elv-part-active-halo"
        fill={`url(#${ids.surface})`}
      />

      <g className="elv-part-heartbeat">
        <path
          d="M16 25.8S6.5 20.1 6.5 13a5.1 5.1 0 0 1 9.5-2.8A5.1 5.1 0 0 1 25.5 13c0 7.1-9.5 12.8-9.5 12.8Z"
          fill={`url(#${ids.blue})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M8.8 14.8h2.8l1.6-3.2 2 5.8 1.7-4 1.3 1.4h4.8"
          className="elv-part-stroke-draw"
          style={{ "--elv-dash": 24 } as CSSProperties}
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
