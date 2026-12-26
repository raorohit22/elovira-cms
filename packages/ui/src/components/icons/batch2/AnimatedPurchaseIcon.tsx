/**
 * @file AnimatedPurchaseIcon.tsx
 * @description Proprietary animated icon representing Procurement & Purchase Orders (`purchase`).
 * Supplier requisition voucher layered behind a rising approval seal on hover.
 */

import type { CSSProperties } from "react";
import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG procurement PO card with animated verification seal checkmark. */
export function AnimatedPurchaseIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="purchase" {...props}>
      <EloviraBrandDefs ids={ids} />

      <rect
        x="4.5"
        y="7.8"
        width="17.5"
        height="13.5"
        rx="2.8"
        fill={`url(#${ids.surface})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.65"
      />

      <g className="elv-part-float">
        <rect
          x="6.8"
          y="5.6"
          width="19.2"
          height="13.8"
          rx="2.8"
          className="elv-part-active-halo"
          fill={`url(#${ids.blue})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.65"
        />
        <path
          d="M7 9.6h18.8"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="2.2"
          opacity="0.88"
        />
        <path
          d="M9.8 14.5h6.5"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </g>

      <circle
        cx="22.4"
        cy="22"
        r="5.2"
        fill={`url(#${ids.teal})`}
        stroke="var(--elv-icon-cutout-border, #ffffff)"
        strokeWidth="1.45"
      />
      <path
        d="M20.2 22l1.6 1.5 3-3"
        className="elv-part-stroke-draw"
        style={{ "--elv-dash": 12 } as CSSProperties}
        stroke="var(--elv-icon-on-accent, #ffffff)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </EloviraSvgCanvas>
  );
}
