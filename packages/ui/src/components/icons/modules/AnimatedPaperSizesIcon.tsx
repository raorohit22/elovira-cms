/**
 * @file AnimatedPaperSizesIcon.tsx
 * @description Proprietary animated icon representing Paper Sizes & Print Dimensions (`paper_sizes`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedPaperSizesIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="paper_sizes" {...props}>
      <EloviraBrandDefs ids={ids} />

      <rect
        x="7"
        y="4.8"
        width="18"
        height="22.4"
        rx="2.6"
        fill="var(--elv-icon-paper, #ffffff)"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />
      <g className="elv-part-float">
        <path
          d="M10.2 12.2V8.5h3.7M21.8 19.8v3.7h-3.7"
          stroke="var(--elv-icon-stroke-blue, #2563eb)"
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          x="13.2"
          y="13.2"
          width="5.6"
          height="5.6"
          rx="1.2"
          fill={`url(#${ids.blue})`}
        />
      </g>
    </EloviraSvgCanvas>
  );
}
