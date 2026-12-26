/**
 * @file AnimatedPrescriptionIcon.tsx
 * @description Proprietary animated icon representing Medication Orders & Prescriptions (`prescriptions`).
 * Clean geometric Rx pad paired with a hovering dual-tone medication capsule on interaction.
 */

import type { CSSProperties } from "react";
import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG Rx prescription sheet with ascending pill capsule and animated dosage lines. */
export function AnimatedPrescriptionIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="prescriptions" {...props}>
      <EloviraBrandDefs ids={ids} />

      {/* Prescription paper */}
      <rect
        x="4.5"
        y="4.8"
        width="17.5"
        height="22.4"
        rx="3.6"
        fill="var(--elv-icon-paper, #ffffff)"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />

      {/* Crisp geometric Rx monogram */}
      <path
        d="M8.5 14.5v-5.8h2.6a1.8 1.8 0 0 1 0 3.6H8.5M11.1 12.3l4.6 5M15.7 12.3l-3.4 3.7"
        stroke="var(--elv-icon-stroke-indigo, #4f46e5)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Sequential dosage instruction strokes */}
      <path
        d="M8.5 20h8"
        className="elv-part-stroke-draw"
        style={{ "--elv-dash": 12 } as CSSProperties}
        stroke="var(--elv-icon-stroke-blue, #2563eb)"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M8.5 23.2h5.2"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.78"
      />

      {/* Dual-tone diagonal floating capsule pivoted safely via outer translate */}
      <g transform="translate(23 19.5) rotate(-32)">
        <g className="elv-part-capsule">
          <rect
            x="-4.5"
            y="-2.6"
            width="9"
            height="5.2"
            rx="2.6"
            fill={`url(#${ids.blue})`}
            stroke="var(--elv-icon-ink, #1e3a8a)"
            strokeWidth="1.5"
          />
          <path
            d="M0 -2.6h1.9a2.6 2.6 0 0 1 0 5.2H0V-2.6z"
            fill={`url(#${ids.teal})`}
          />
          <line
            x1="0"
            y1="-2.4"
            x2="0"
            y2="2.4"
            stroke="var(--elv-icon-ink, #1e3a8a)"
            strokeWidth="1.25"
          />
          <path
            d="M-3 -1h1.6"
            stroke="var(--elv-icon-on-accent, #ffffff)"
            strokeWidth="1"
            strokeLinecap="round"
            opacity="0.85"
          />
        </g>
      </g>
    </EloviraSvgCanvas>
  );
}
