/**
 * @file AnimatedPaymentsIcon.tsx
 * @description Proprietary animated icon representing Payments Ledger (`payments`).
 * Layered payment cards with subtle hover lift and verified settlement indicator.
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG dual payment card ledger with floating foreground card and verified badge. */
export function AnimatedPaymentsIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="payments" {...props}>
      <EloviraBrandDefs ids={ids} />

      <rect
        x="4.5"
        y="7.5"
        width="19"
        height="13.5"
        rx="2.8"
        fill={`url(#${ids.surface})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.65"
      />

      <g className="elv-part-float">
        <rect
          x="7.5"
          y="10.5"
          width="20"
          height="14"
          rx="2.8"
          className="elv-part-active-halo"
          fill={`url(#${ids.indigo})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.7"
        />
        <rect
          x="7.8"
          y="14"
          width="19.4"
          height="2.8"
          fill="var(--elv-icon-on-accent, #ffffff)"
          opacity="0.9"
        />
        <path
          d="M10.5 20.5h6"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle
          cx="22.8"
          cy="20.4"
          r="1.9"
          className="elv-part-pulse"
          fill="var(--elv-icon-accent-glow, #99f6e4)"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
