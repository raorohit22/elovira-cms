/**
 * @file AnimatedCriticalAlertsIcon.tsx
 * @description Proprietary animated icon representing Clinical Critical Alerts & Suspicious Events (`critical_alerts`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedCriticalAlertsIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="critical_alerts" {...props}>
      <EloviraBrandDefs ids={ids} />

      <path
        d="M6.4 10.6a4 4 0 0 1 1.6-2.4M25.6 10.6a4 4 0 0 0-1.6-2.4M16 4.4v2"
        className="elv-part-pulse"
        stroke="var(--elv-icon-stroke-blue, #2563eb)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M10.2 14.5a5.8 5.8 0 0 1 11.6 0v7.8H10.2v-7.8Z"
        className="elv-part-active-halo"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <rect
        x="7"
        y="22.3"
        width="18"
        height="4.4"
        rx="2.1"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.7"
      />
      <path
        d="M16 12.6v4.2"
        stroke="var(--elv-icon-on-accent, #ffffff)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="16" cy="19.3" r="1.15" className="elv-part-pulse" fill="var(--elv-icon-accent-glow, #99f6e4)" />
    </EloviraSvgCanvas>
  );
}
