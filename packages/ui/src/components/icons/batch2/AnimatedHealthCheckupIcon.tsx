/**
 * @file AnimatedHealthCheckupIcon.tsx
 * @description Proprietary animated icon representing Health Checkup & Preventive Packages (`health_checkup`).
 * Clinical preventive shield housing an elevated heart wellness emblem.
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG preventive health shield with animated wellness heart center. */
export function AnimatedHealthCheckupIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="health_checkup" {...props}>
      <EloviraBrandDefs ids={ids} />

      <path
        d="M16 4.5l9.5 3.6v6.8c0 5.9-4.1 10.7-9.5 12.6-5.4-1.9-9.5-6.7-9.5-12.6V8.1L16 4.5Z"
        className="elv-part-active-halo"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />

      <circle
        cx="16"
        cy="15"
        r="5.6"
        fill="var(--elv-icon-paper, #ffffff)"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.35"
      />

      <path
        d="M16 18.3s-3.1-2-3.1-4.1a1.7 1.7 0 0 1 3.1-.9 1.7 1.7 0 0 1 3.1.9c0 2.1-3.1 4.1-3.1 4.1Z"
        className="elv-part-heartbeat"
        fill="var(--elv-icon-stroke-teal, #0d9488)"
      />
    </EloviraSvgCanvas>
  );
}
