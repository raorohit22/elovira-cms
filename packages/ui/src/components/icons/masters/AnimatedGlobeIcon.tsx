/**
 * @file AnimatedGlobeIcon.tsx
 * @description Proprietary animated icon representing Countries & Global Geo Masters (`globe`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedGlobeIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="globe" {...props}>
      <EloviraBrandDefs ids={ids} />

      <circle
        cx="16"
        cy="16"
        r="10.5"
        className="elv-part-active-halo"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />
      <g className="elv-part-float">
        <ellipse
          cx="16"
          cy="16"
          rx="4.8"
          ry="10.5"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.45"
          opacity="0.9"
        />
        <path
          d="M6.4 12.6h19.2M6.4 19.4h19.2"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.85"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
