/**
 * @file AnimatedAttendanceIcon.tsx
 * @description Proprietary animated icon representing Staff Attendance & Timecards (`attendance`).
 */

import type { CSSProperties } from "react";
import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedAttendanceIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="attendance" {...props}>
      <EloviraBrandDefs ids={ids} />

      <rect
        x="5"
        y="5.2"
        width="22"
        height="21.6"
        rx="3.4"
        fill="var(--elv-icon-paper, #ffffff)"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />
      <circle cx="11.5" cy="12" r="2.6" fill={`url(#${ids.indigo})`} />
      <path
        d="M8.2 19.6c.7-2 2-3 3.3-3s2.6 1 3.3 3"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
      <circle
        cx="21.8"
        cy="19.5"
        r="5.2"
        className="elv-part-float"
        fill={`url(#${ids.teal})`}
        stroke="var(--elv-icon-cutout-border, #ffffff)"
        strokeWidth="1.5"
      />
      <path
        d="M19.4 19.6l1.7 1.7 3.2-3.4"
        className="elv-part-stroke-draw"
        style={{ "--elv-dash": 12 } as CSSProperties}
        stroke="var(--elv-icon-on-accent, #ffffff)"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </EloviraSvgCanvas>
  );
}
