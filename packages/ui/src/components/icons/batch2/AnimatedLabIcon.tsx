/**
 * @file AnimatedLabIcon.tsx
 * @description Proprietary animated icon representing Laboratory Tests & Diagnostics (`lab`).
 * Clinical laboratory microscope frame paired with a rocking optical barrel & glowing beaker.
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG laboratory microscope with subtly rocking optical barrel & glowing reagent sample. */
export function AnimatedLabIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="lab" {...props}>
      <EloviraBrandDefs ids={ids} />

      {/* Microscope base + C-arm */}
      <path
        d="M17.2 10.6a6.8 6.8 0 0 1 2.2 13.8"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <rect
        x="6.5"
        y="24"
        width="18.5"
        height="3.2"
        rx="1.6"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.5"
      />
      <path
        d="M9 19.6h7.5"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.9"
        strokeLinecap="round"
      />

      {/* Glowing sample beaker accent */}
      <circle
        cx="11.2"
        cy="17.2"
        r="2"
        className="elv-part-pulse"
        fill={`url(#${ids.teal})`}
      />

      {/* Tilted microscope optical turret pivoting gently */}
      <g transform="translate(15 11.2) rotate(-22)">
        <g className="elv-part-clock-pivot elv-part-rock">
          <rect
            x="-2.6"
            y="-6.5"
            width="5.2"
            height="10.4"
            rx="1.6"
            className="elv-part-active-halo"
            fill={`url(#${ids.blue})`}
            stroke="var(--elv-icon-ink, #1e3a8a)"
            strokeWidth="1.6"
          />
          <line
            x1="-1"
            y1="-4.2"
            x2="-1"
            y2="1.2"
            stroke="var(--elv-icon-on-accent, #ffffff)"
            strokeWidth="1.15"
            strokeLinecap="round"
            opacity="0.85"
          />
        </g>
      </g>
    </EloviraSvgCanvas>
  );
}
