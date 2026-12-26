/**
 * @file AnimatedNotificationsIcon.tsx
 * @description Proprietary animated icon representing Notification Center & Alerts (`notifications`).
 * Sculpted notification bell swinging gently from its top crown with an active unread beacon.
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG notification bell ringing smoothly around top pivot with glowing unread beacon. */
export function AnimatedNotificationsIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="notifications" {...props}>
      <EloviraBrandDefs ids={ids} />

      <g transform="translate(16 6.2)">
        <g className="elv-part-clock-pivot elv-part-rock">
          <path
            d="M0 0v-1.2"
            stroke="var(--elv-icon-ink, #1e3a8a)"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M-6.4 8.2a6.4 6.4 0 0 1 12.8 0c0 4.5 1.8 6 2.6 6.8H-9c.8-.8 2.6-2.3 2.6-6.8Z"
            className="elv-part-active-halo"
            fill={`url(#${ids.blue})`}
            stroke="var(--elv-icon-ink, #1e3a8a)"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M-3.5 9.2c0-2 .9-3.4 2.1-4.1"
            stroke="var(--elv-icon-on-accent, #ffffff)"
            strokeWidth="1.35"
            strokeLinecap="round"
            opacity="0.78"
          />
          <path
            d="M-2.2 15.2a2.4 2.4 0 0 0 4.4 0"
            stroke="var(--elv-icon-ink, #1e3a8a)"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </g>
      </g>

      <circle
        cx="23.4"
        cy="8.4"
        r="3"
        className="elv-part-pulse"
        fill={`url(#${ids.teal})`}
        stroke="var(--elv-icon-cutout-border, #ffffff)"
        strokeWidth="1.35"
      />
    </EloviraSvgCanvas>
  );
}
