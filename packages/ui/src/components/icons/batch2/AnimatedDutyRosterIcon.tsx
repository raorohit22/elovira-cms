/**
 * @file AnimatedDutyRosterIcon.tsx
 * @description Proprietary animated icon representing Doctor Duty Roster & Working Shifts (`duty_roster`).
 * Shift timetable card paired with an analog shift dial sweeping cleanly on hover.
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG duty roster schedule with animated shift clock hand. */
export function AnimatedDutyRosterIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="duty_roster" {...props}>
      <EloviraBrandDefs ids={ids} />

      <rect
        x="4.5"
        y="5.5"
        width="19.5"
        height="20"
        rx="3.6"
        fill="var(--elv-icon-paper, #ffffff)"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />

      <path
        d="M4.5 9.1a3.6 3.6 0 0 1 3.6-3.6h12.3a3.6 3.6 0 0 1 3.6 3.6v2.1H4.5V9.1Z"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />

      <path
        d="M8.5 15.5h8.2M8.5 19.3h5.4"
        stroke="var(--elv-icon-stroke-blue, #2563eb)"
        strokeWidth="1.75"
        strokeLinecap="round"
      />

      <circle
        cx="22"
        cy="21.5"
        r="5.5"
        className="elv-part-active-halo"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-cutout-border, #ffffff)"
        strokeWidth="1.5"
      />

      <g transform="translate(22 21.5)">
        <line
          x1="0"
          y1="0"
          x2="2.2"
          y2="1.2"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.9"
        />
        <line
          x1="0"
          y1="0"
          x2="0"
          y2="-2.9"
          className="elv-part-clock-pivot elv-part-clock-hand"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.65"
          strokeLinecap="round"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
