/**
 * @file AnimatedBillingIcon.tsx
 * @description Proprietary animated icon representing Patient Billing & Invoices (`billing`).
 * Scalloped clinical invoice sheet with drawing line items and a settled currency seal.
 */

import type { CSSProperties } from "react";
import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG medical invoice receipt with animated item lines and paid badge. */
export function AnimatedBillingIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="billing" {...props}>
      <EloviraBrandDefs ids={ids} />

      <g className="elv-part-float">
        <path
          d="M6.5 5.2h15.5a2 2 0 0 1 2 2v18.4l-2.8-1.8-2.4 1.8-2.5-1.8-2.5 1.8-2.5-1.8-2.8 1.8V7.2a2 2 0 0 1 2-2Z"
          className="elv-part-active-halo"
          fill={`url(#${ids.blue})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M9.8 10.6h9M9.8 14.5h6.2"
          className="elv-part-stroke-draw"
          style={{ "--elv-dash": 18 } as CSSProperties}
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <path
          d="M9.8 18.4h8.2"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.78"
        />
      </g>

      <circle
        cx="23"
        cy="22"
        r="5"
        fill={`url(#${ids.teal})`}
        stroke="var(--elv-icon-cutout-border, #ffffff)"
        strokeWidth="1.45"
      />
      <path
        d="M21.1 22l1.3 1.3 2.7-2.7"
        className="elv-part-pulse"
        stroke="var(--elv-icon-on-accent, #ffffff)"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </EloviraSvgCanvas>
  );
}
