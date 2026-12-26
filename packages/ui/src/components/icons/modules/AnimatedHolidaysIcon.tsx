/**
 * @file AnimatedHolidaysIcon.tsx
 * @description Proprietary animated icon representing Public Holidays & Clinic Closures (`holidays`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedHolidaysIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="holidays" {...props}>
      <EloviraBrandDefs ids={ids} />

      <rect
        x="4.8"
        y="6.4"
        width="22.4"
        height="20.4"
        rx="3.4"
        fill="var(--elv-icon-paper, #ffffff)"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />
      <path
        d="M4.8 10.6a3.4 3.4 0 0 1 3.4-3.4h15.6a3.4 3.4 0 0 1 3.4 3.4v2H4.8v-2Z"
        fill={`url(#${ids.blue})`}
      />
      <path
        d="M10.8 4.4v3.2M21.2 4.4v3.2"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M16 14.2l1.45 2.9 3.2.45-2.3 2.25.55 3.15-2.9-1.5-2.9 1.5.55-3.15-2.3-2.25 3.2-.45L16 14.2Z"
        className="elv-part-pulse"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
    </EloviraSvgCanvas>
  );
}
