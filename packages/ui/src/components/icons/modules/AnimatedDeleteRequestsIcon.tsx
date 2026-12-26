/**
 * @file AnimatedDeleteRequestsIcon.tsx
 * @description Proprietary animated icon representing Account Deletion Requests (`delete_requests`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedDeleteRequestsIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="delete_requests" {...props}>
      <EloviraBrandDefs ids={ids} />

      <circle
        cx="12.5"
        cy="10.8"
        r="4.2"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.7"
      />
      <path
        d="M5.5 24.8c1-4 3.8-6 7-6 2.6 0 4.8 1.2 6.2 3.8"
        fill={`url(#${ids.surface})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle
        cx="22.4"
        cy="20.6"
        r="5.2"
        className="elv-part-pulse"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-cutout-border, #ffffff)"
        strokeWidth="1.5"
      />
      <path
        d="M19.8 20.6h5.2"
        stroke="var(--elv-icon-on-accent, #ffffff)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </EloviraSvgCanvas>
  );
}
