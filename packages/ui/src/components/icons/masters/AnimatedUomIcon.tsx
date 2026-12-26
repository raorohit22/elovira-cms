/**
 * @file AnimatedUomIcon.tsx
 * @description Proprietary animated icon representing Units of Measurement (`uoms`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedUomIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="uoms" {...props}>
      <EloviraBrandDefs ids={ids} />

      <g transform="translate(16 16) rotate(-28)">
        <g className="elv-part-rock">
          <rect
            x="-10.5"
            y="-4"
            width="21"
            height="8"
            rx="2.2"
            className="elv-part-active-halo"
            fill={`url(#${ids.blue})`}
            stroke="var(--elv-icon-ink, #1e3a8a)"
            strokeWidth="1.65"
          />
          <path
            d="M-6 -4v3M-2 -4v2M2 -4v3M6 -4v2"
            stroke="var(--elv-icon-on-accent, #ffffff)"
            strokeWidth="1.45"
            strokeLinecap="round"
          />
        </g>
      </g>
    </EloviraSvgCanvas>
  );
}
