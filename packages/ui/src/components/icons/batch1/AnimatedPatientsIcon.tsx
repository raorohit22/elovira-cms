/**
 * @file AnimatedPatientsIcon.tsx
 * @description Proprietary animated icon representing Patient Intake & Registry (`patients`).
 * Layered avatar portrait + clinical intake sheet with floating medical badge on hover.
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG patient chart + person silhouette with floating clinical badge. */
export function AnimatedPatientsIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="patients" {...props}>
      <EloviraBrandDefs ids={ids} />

      {/* Patient intake record card base */}
      <rect
        x="4"
        y="5.5"
        width="18.5"
        height="21.5"
        rx="4"
        fill={`url(#${ids.surface})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />

      {/* Person head */}
      <circle
        cx="11.5"
        cy="12"
        r="3"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.5"
      />

      {/* Person shoulders arch */}
      <path
        d="M6.8 23.2c0-2.7 2.1-4.6 4.7-4.6s4.7 1.9 4.7 4.6"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Intake summary lines */}
      <path
        d="M16.8 18.8h3.2M16.8 22h2.4"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.72"
      />

      {/* Floating clinical intake cross badge */}
      <g className="elv-part-float">
        <circle
          cx="23"
          cy="10.5"
          r="5"
          className="elv-part-active-halo"
          fill={`url(#${ids.teal})`}
          stroke="var(--elv-icon-cutout-border, #ffffff)"
          strokeWidth="1.5"
        />
        <path
          d="M23 8.4v4.2M20.9 10.5h4.2"
          className="elv-part-pulse"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.85"
          strokeLinecap="round"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
