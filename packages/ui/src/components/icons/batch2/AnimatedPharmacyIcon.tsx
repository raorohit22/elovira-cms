/**
 * @file AnimatedPharmacyIcon.tsx
 * @description Proprietary animated icon representing Pharmacy & Dispensary (`pharmacy`).
 * Protective clinical shield framing an elevated dual-tone medication capsule.
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG dispensary shield with floating beveled medication capsule. */
export function AnimatedPharmacyIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="pharmacy" {...props}>
      <EloviraBrandDefs ids={ids} />

      <path
        d="M16 4.5l9.2 3.5v6.8c0 5.6-3.9 10.4-9.2 12.5-5.3-2.1-9.2-6.9-9.2-12.5V8L16 4.5Z"
        className="elv-part-active-halo"
        fill={`url(#${ids.surface})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />

      <g transform="translate(16 15.6) rotate(-32)">
        <g className="elv-part-capsule">
          <rect
            x="-6"
            y="-3.3"
            width="12"
            height="6.6"
            rx="3.3"
            fill={`url(#${ids.blue})`}
            stroke="var(--elv-icon-ink, #1e3a8a)"
            strokeWidth="1.65"
          />
          <path
            d="M0 -3.3h2.7a3.3 3.3 0 0 1 0 6.6H0V-3.3z"
            fill={`url(#${ids.teal})`}
          />
          <line
            x1="0"
            y1="-3.1"
            x2="0"
            y2="3.1"
            stroke="var(--elv-icon-ink, #1e3a8a)"
            strokeWidth="1.4"
          />
          <path
            d="M-3.8 -1.2h2"
            stroke="var(--elv-icon-on-accent, #ffffff)"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.9"
          />
        </g>
      </g>
    </EloviraSvgCanvas>
  );
}
