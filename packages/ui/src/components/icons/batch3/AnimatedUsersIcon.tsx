/**
 * @file AnimatedUsersIcon.tsx
 * @description Proprietary animated icon representing User Accounts & Access (`users`).
 * Account identity avatar paired with a floating IAM access key crest.
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG IAM user account portrait with floating credential key badge. */
export function AnimatedUsersIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="users" {...props}>
      <EloviraBrandDefs ids={ids} />

      <circle
        cx="13.2"
        cy="11"
        r="3.8"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />
      <path
        d="M6.2 25.2c0-3.7 3-6.2 7-6.2 1.8 0 3.4.5 4.7 1.4"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
        strokeLinecap="round"
      />

      <g className="elv-part-float">
        <circle
          cx="22.4"
          cy="19.6"
          r="5"
          className="elv-part-active-halo"
          fill={`url(#${ids.teal})`}
          stroke="var(--elv-icon-cutout-border, #ffffff)"
          strokeWidth="1.45"
        />
        <circle
          cx="21.1"
          cy="19.6"
          r="1.5"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.45"
        />
        <path
          d="M22.6 19.6h2.8M24.6 19.6v1.4"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.45"
          strokeLinecap="round"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
