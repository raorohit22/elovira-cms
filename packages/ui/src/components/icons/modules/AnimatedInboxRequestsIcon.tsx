/**
 * @file AnimatedInboxRequestsIcon.tsx
 * @description Proprietary animated icon representing Appointment, Leave & Ticket Requests (`inbox_requests`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedInboxRequestsIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="inbox_requests" {...props}>
      <EloviraBrandDefs ids={ids} />

      <g className="elv-part-folder-fan">
        <rect
          x="8.2"
          y="4.8"
          width="15.6"
          height="12"
          rx="2.4"
          fill="var(--elv-icon-paper, #ffffff)"
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.65"
        />
        <path
          d="M11.6 8.8h6.2M11.6 12h8.8"
          stroke="var(--elv-icon-stroke-blue, #2563eb)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>

      <path
        d="M5 15.2h5.8l2 3.2h6.4l2-3.2H27v9.4a2.6 2.6 0 0 1-2.6 2.6H7.6A2.6 2.6 0 0 1 5 24.6v-9.4Z"
        className="elv-part-active-halo"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <circle
        cx="23.5"
        cy="22.4"
        r="2"
        className="elv-part-pulse"
        fill="var(--elv-icon-on-accent, #ffffff)"
      />
    </EloviraSvgCanvas>
  );
}
