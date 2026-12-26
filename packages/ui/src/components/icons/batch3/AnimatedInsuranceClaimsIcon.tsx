/**
 * @file AnimatedInsuranceClaimsIcon.tsx
 * @description Proprietary animated icon representing Insurance Claims & Coverage (`insurance_claims`).
 * Protective coverage shield guarding a verified medical claim approval stroke.
 */

import type { CSSProperties } from "react";
import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG insurance coverage shield with animated claim verification tick. */
export function AnimatedInsuranceClaimsIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="insurance_claims" {...props}>
      <EloviraBrandDefs ids={ids} />

      <rect
        x="4.5"
        y="6.2"
        width="16.5"
        height="19.5"
        rx="3"
        fill={`url(#${ids.surface})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.65"
      />
      <path
        d="M8 11.4h6.5M8 15h4.5"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.7"
      />

      <g className="elv-part-float">
        <path
          d="M20.5 11.2l7 2.6v4.6c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9v-4.6l7-2.6Z"
          className="elv-part-active-halo"
          fill={`url(#${ids.blue})`}
          stroke="var(--elv-icon-cutout-border, #ffffff)"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M17.8 18.8l1.9 1.8 3.6-3.6"
          className="elv-part-stroke-draw"
          style={{ "--elv-dash": 12 } as CSSProperties}
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
