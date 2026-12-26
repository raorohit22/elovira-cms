/**
 * @file AnimatedClinicalNotesIcon.tsx
 * @description Proprietary animated icon representing Nursing Clinical Notes & Templates (`clinical_notes`).
 */

import type { CSSProperties } from "react";
import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedClinicalNotesIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="clinical_notes" {...props}>
      <EloviraBrandDefs ids={ids} />

      <rect
        x="5.5"
        y="4.8"
        width="17.5"
        height="22.4"
        rx="3.2"
        fill="var(--elv-icon-paper, #ffffff)"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />
      <path
        d="M9.5 10.5h9.5M9.5 15h8.2M9.5 19.5h6.5"
        className="elv-part-stroke-draw"
        style={{ "--elv-dash": 24 } as CSSProperties}
        stroke="var(--elv-icon-stroke-blue, #2563eb)"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
      <g className="elv-part-rock">
        <path
          d="M24.6 8.2l3 3-9.2 9.2-3.6.7.7-3.6 9.1-9.3Z"
          fill={`url(#${ids.indigo})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M22.2 10.6l3 3"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
