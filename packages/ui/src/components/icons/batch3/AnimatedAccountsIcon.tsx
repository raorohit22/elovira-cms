/**
 * @file AnimatedAccountsIcon.tsx
 * @description Proprietary animated icon representing Accounting & Transactions (`accounts`).
 * Treasury ledger wallet paired with an upward financial trend stroke draw.
 */

import type { CSSProperties } from "react";
import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG financial accounts wallet with animated upward trend stroke. */
export function AnimatedAccountsIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="accounts" {...props}>
      <EloviraBrandDefs ids={ids} />

      {/* Upward financial trend arrow */}
      <path
        d="M7 10.6l5-3.8 3.6 2.5 6.4-4.5M18.8 4.4l3.5.4-.3 3.5"
        className="elv-part-stroke-draw"
        style={{ "--elv-dash": 24 } as CSSProperties}
        stroke="var(--elv-icon-stroke-teal, #0d9488)"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Ledger wallet body */}
      <rect
        x="4.5"
        y="12.6"
        width="23"
        height="14"
        rx="3.2"
        className="elv-part-active-halo"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />

      <circle
        cx="16"
        cy="19.6"
        r="3"
        className="elv-part-pulse"
        fill="var(--elv-icon-on-accent, #ffffff)"
      />
      <circle
        cx="16"
        cy="19.6"
        r="1.2"
        fill={`url(#${ids.indigo})`}
      />
    </EloviraSvgCanvas>
  );
}
