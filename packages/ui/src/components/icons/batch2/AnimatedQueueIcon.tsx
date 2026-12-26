/**
 * @file AnimatedQueueIcon.tsx
 * @description Proprietary animated icon representing Patient Queue Management (`queue`).
 * Ordered patient token strips stepping forward with a live active counter indicator.
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG ordered queue token cards with live counter indicator pulse. */
export function AnimatedQueueIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="queue" {...props}>
      <EloviraBrandDefs ids={ids} />

      {/* Current active serving token */}
      <g className="elv-part-stagger-1">
        <rect
          x="5.5"
          y="5.2"
          width="21"
          height="5.8"
          rx="2.6"
          className="elv-part-active-halo"
          fill={`url(#${ids.blue})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.65"
        />
        <circle
          cx="9.8"
          cy="8.1"
          r="1.35"
          className="elv-part-pulse"
          fill="var(--elv-icon-accent-glow, #99f6e4)"
        />
        <path
          d="M13.2 8.1h9.2"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </g>

      {/* Next-in-line token */}
      <g className="elv-part-stagger-2">
        <rect
          x="5.5"
          y="13.1"
          width="21"
          height="5.8"
          rx="2.6"
          fill={`url(#${ids.indigo})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.65"
        />
        <circle cx="9.8" cy="16" r="1.15" fill="var(--elv-icon-on-accent, #ffffff)" />
        <path
          d="M13.2 16h7.8"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.9"
        />
      </g>

      {/* Waiting token */}
      <g className="elv-part-stagger-3">
        <rect
          x="5.5"
          y="21"
          width="21"
          height="5.8"
          rx="2.6"
          fill={`url(#${ids.surface})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.65"
        />
        <circle cx="9.8" cy="23.9" r="1.1" fill="var(--elv-icon-stroke-indigo, #4f46e5)" />
        <path
          d="M13.2 23.9h6.4"
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.72"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
