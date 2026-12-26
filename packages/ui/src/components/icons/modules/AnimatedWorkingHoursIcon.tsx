/**
 * @file AnimatedWorkingHoursIcon.tsx
 * @description Proprietary animated icon representing Working Hours & Scheduled Cron Jobs (`working_hours`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedWorkingHoursIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="working_hours" {...props}>
      <EloviraBrandDefs ids={ids} />

      <circle
        cx="16"
        cy="16"
        r="11"
        className="elv-part-active-halo"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />
      <circle
        cx="16"
        cy="16"
        r="7.4"
        fill="var(--elv-icon-paper, #ffffff)"
      />
      <g transform="translate(16 16)">
        <g className="elv-part-clock-pivot elv-part-clock-hand">
          <path
            d="M0-5.2V0l3.6 2.1"
            stroke="var(--elv-icon-stroke-blue, #2563eb)"
            strokeWidth="1.85"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        <circle cx="0" cy="0" r="1.5" fill={`url(#${ids.indigo})`} />
      </g>
    </EloviraSvgCanvas>
  );
}
