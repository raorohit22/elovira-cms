/**
 * @file AnimatedTransfersIcon.tsx
 * @description Proprietary animated icon representing Stock & Financial Transfers (`transfers`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedTransfersIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="transfers" {...props}>
      <EloviraBrandDefs ids={ids} />

      <g className="elv-part-stagger-1">
        <rect
          x="5.2"
          y="7"
          width="21.6"
          height="7"
          rx="2.6"
          fill={`url(#${ids.blue})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.65"
        />
        <path
          d="M9 10.5h13M19 8l3 2.5-3 2.5"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      <g className="elv-part-stagger-2">
        <rect
          x="5.2"
          y="18"
          width="21.6"
          height="7"
          rx="2.6"
          fill={`url(#${ids.indigo})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.65"
        />
        <path
          d="M23 21.5H10M13 19l-3 2.5 3 2.5"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
