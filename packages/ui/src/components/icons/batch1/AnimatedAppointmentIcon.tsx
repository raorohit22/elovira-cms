/**
 * @file AnimatedAppointmentIcon.tsx
 * @description Proprietary animated icon for Scheduling & Appointments (`appointments`).
 * Calendar sheet with animated confirmation stroke draw and sweeping dial hand on hover.
 */

import type { CSSProperties } from "react";
import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG medical scheduling calendar with animated confirmation check & sweeping clock hand. */
export function AnimatedAppointmentIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="appointments" {...props}>
      <EloviraBrandDefs ids={ids} />

      {/* Calendar frame */}
      <rect
        x="4"
        y="6.5"
        width="20.5"
        height="19.5"
        rx="3.8"
        fill="var(--elv-icon-paper, #ffffff)"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />

      {/* Calendar Royal Blue header band */}
      <path
        d="M4 10.3a3.8 3.8 0 0 1 3.8-3.8h12.9a3.8 3.8 0 0 1 3.8 3.8v2.2H4v-2.2z"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />

      {/* Binding pins */}
      <path
        d="M9.5 4.2v3.3M19 4.2v3.3"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
        strokeLinecap="round"
      />

      {/* Progressive confirmation checkmark inside schedule body */}
      <path
        d="M8.6 18.4l2.4 2.3 4.6-4.6"
        className="elv-part-stroke-draw"
        style={{ "--elv-dash": 18 } as CSSProperties}
        stroke="var(--elv-icon-stroke-teal, #0d9488)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Overlapping Indigo schedule time dial */}
      <circle
        cx="22.5"
        cy="22"
        r="5.5"
        className="elv-part-active-halo"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-cutout-border, #ffffff)"
        strokeWidth="1.5"
      />
      {/* Static reference hand + sweeping hand pivoted safely around (0,0) */}
      <g transform="translate(22.5 22)">
        <line
          x1="0"
          y1="0"
          x2="2.2"
          y2="1.2"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.9"
        />
        <line
          x1="0"
          y1="0"
          x2="0"
          y2="-2.9"
          className="elv-part-clock-pivot elv-part-clock-hand"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.65"
          strokeLinecap="round"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
