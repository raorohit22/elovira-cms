/**
 * @file AnimatedTagsIcon.tsx
 * @description Proprietary animated icon representing Taxonomy & Reference Categories (`tags`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedTagsIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="tags" {...props}>
      <EloviraBrandDefs ids={ids} />

      <g className="elv-part-float">
        <path
          d="M5.5 6.8a1.8 1.8 0 0 1 1.8-1.8h7.4l11.2 11.2a1.8 1.8 0 0 1 0 2.5l-7.2 7.2a1.8 1.8 0 0 1-2.5 0L5.5 14.2V6.8Z"
          className="elv-part-active-halo"
          fill={`url(#${ids.indigo})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <circle
          cx="10.8"
          cy="10.5"
          r="1.9"
          className="elv-part-pulse"
          fill="var(--elv-icon-accent-glow, #99f6e4)"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
