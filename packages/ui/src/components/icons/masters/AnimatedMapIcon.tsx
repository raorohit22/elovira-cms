/**
 * @file AnimatedMapIcon.tsx
 * @description Proprietary animated icon representing States & Regional Boundaries (`regions`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedMapIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="regions" {...props}>
      <EloviraBrandDefs ids={ids} />

      <g className="elv-part-float">
        <path
          d="M5 7.5l7-2.5 8 2.6 7-2.6v19l-7 2.6-8-2.6-7 2.5V7.5Z"
          className="elv-part-active-halo"
          fill={`url(#${ids.surface})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M12 5v19l8 2.6V7.6L12 5Z"
          fill={`url(#${ids.indigo})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <circle
          cx="16"
          cy="14.5"
          r="2.1"
          className="elv-part-pulse"
          fill="var(--elv-icon-accent-glow, #99f6e4)"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
