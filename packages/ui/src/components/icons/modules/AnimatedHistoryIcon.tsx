/**
 * @file AnimatedHistoryIcon.tsx
 * @description Proprietary animated icon representing Export History & Security Audit Timeline (`history`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedHistoryIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="history" {...props}>
      <EloviraBrandDefs ids={ids} />

      <circle
        cx="16"
        cy="16"
        r="10.4"
        fill={`url(#${ids.surface})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />
      <path
        d="M8.8 10.6A8.8 8.8 0 1 1 8.4 20.6"
        stroke="var(--elv-icon-stroke-blue, #2563eb)"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M6.4 8.2v3.6H10"
        className="elv-part-rock"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g transform="translate(16 16)">
        <g className="elv-part-clock-pivot elv-part-clock-hand">
          <path
            d="M0-4.4V0l3.2 2"
            stroke="var(--elv-icon-stroke-indigo, #4f46e5)"
            strokeWidth="1.85"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        <circle cx="0" cy="0" r="1.7" fill={`url(#${ids.blue})`} />
      </g>
    </EloviraSvgCanvas>
  );
}
