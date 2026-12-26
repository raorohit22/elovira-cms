/**
 * @file AnimatedExpiryAlertsIcon.tsx
 * @description Proprietary animated icon representing Batch Expiry Alerts & Deadlines (`expiry_alerts`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedExpiryAlertsIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="expiry_alerts" {...props}>
      <EloviraBrandDefs ids={ids} />

      <path
        d="M8.5 5.4h15M8.5 26.6h15"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      <path
        d="M10.2 5.8v4.8c0 2.5 5.8 4.4 5.8 5.4s-5.8 2.9-5.8 5.4v4.8h11.6v-4.8c0-2.5-5.8-4.4-5.8-5.4s5.8-2.9 5.8-5.4V5.8H10.2Z"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <circle
        cx="24.2"
        cy="22.8"
        r="4.2"
        className="elv-part-pulse"
        fill={`url(#${ids.teal})`}
        stroke="var(--elv-icon-cutout-border, #ffffff)"
        strokeWidth="1.5"
      />
      <path
        d="M24.2 21v2.2"
        stroke="var(--elv-icon-on-accent, #ffffff)"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
    </EloviraSvgCanvas>
  );
}
