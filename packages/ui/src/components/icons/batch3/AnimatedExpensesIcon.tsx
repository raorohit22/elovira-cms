/**
 * @file AnimatedExpensesIcon.tsx
 * @description Proprietary animated icon representing Clinic Expenses & Cost Tracking (`expenses`).
 * Expense voucher sheet paired with a floating deduction badge on hover.
 */

import type { CSSProperties } from "react";
import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG expense sheet with animated summary bar and floating deduction chip. */
export function AnimatedExpensesIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="expenses" {...props}>
      <EloviraBrandDefs ids={ids} />

      <rect
        x="5"
        y="5.2"
        width="18"
        height="21.6"
        rx="3.4"
        fill="var(--elv-icon-paper, #ffffff)"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />

      <path
        d="M5 8.6a3.4 3.4 0 0 1 3.4-3.4h11.2A3.4 3.4 0 0 1 23 8.6v2H5v-2Z"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.6"
      />

      <path
        d="M8.8 15.2h8.2"
        className="elv-part-stroke-draw"
        style={{ "--elv-dash": 12 } as CSSProperties}
        stroke="var(--elv-icon-stroke-blue, #2563eb)"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M8.8 19h5.6"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.72"
      />

      <g className="elv-part-float">
        <circle
          cx="22.4"
          cy="21.5"
          r="5.2"
          className="elv-part-active-halo"
          fill={`url(#${ids.blue})`}
          stroke="var(--elv-icon-cutout-border, #ffffff)"
          strokeWidth="1.45"
        />
        <path
          d="M20.2 21.5h4.4"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
