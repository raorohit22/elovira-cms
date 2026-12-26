/**
 * @file AnimatedSupportIcon.tsx
 * @description Proprietary animated icon representing Support Desk & Communications (`support`).
 * Clinical helpline headset with pulsing acoustic support microphone dot.
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG support desk headset with subtly floating earpiece and pulsing voice node. */
export function AnimatedSupportIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="support" {...props}>
      <EloviraBrandDefs ids={ids} />

      <circle
        cx="16"
        cy="16"
        r="11.8"
        className="elv-part-active-halo"
        fill={`url(#${ids.surface})`}
      />

      <path
        d="M7.5 16.5v-1a8.5 8.5 0 0 1 17 0v1"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.9"
        strokeLinecap="round"
      />

      <g className="elv-part-float">
        <rect
          x="5.5"
          y="14.2"
          width="4.6"
          height="7"
          rx="2.3"
          fill={`url(#${ids.blue})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.5"
        />
        <rect
          x="21.9"
          y="14.2"
          width="4.6"
          height="7"
          rx="2.3"
          fill={`url(#${ids.indigo})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.5"
        />
      </g>

      <path
        d="M24.2 21.2c0 2.5-2.1 4.2-6 4.2"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
      <circle
        cx="16.5"
        cy="25.4"
        r="2"
        className="elv-part-pulse"
        fill={`url(#${ids.teal})`}
      />
    </EloviraSvgCanvas>
  );
}
