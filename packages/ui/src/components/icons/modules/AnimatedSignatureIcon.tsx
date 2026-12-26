/**
 * @file AnimatedSignatureIcon.tsx
 * @description Proprietary animated icon representing Digital Signatures & Sign-offs (`signature`).
 */

import type { CSSProperties } from "react";
import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedSignatureIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="signature" {...props}>
      <EloviraBrandDefs ids={ids} />

      <path
        d="M5 24.8c2.8-3.6 5.2-3.4 7 .2 1.8-2.4 3.4-2.2 4.6.2 1.2-1.8 2.8-1.4 4.2-.2h6"
        className="elv-part-stroke-draw"
        style={{ "--elv-dash": 32 } as CSSProperties}
        stroke="var(--elv-icon-stroke-blue, #2563eb)"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g className="elv-part-rock">
        <path
          d="M23.2 5.4l3.6 3.6-10.2 10.2-4.6 1.1 1.1-4.6L23.2 5.4Z"
          className="elv-part-active-halo"
          fill={`url(#${ids.indigo})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.65"
          strokeLinejoin="round"
        />
        <path
          d="M20.4 8.2l3.6 3.6"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
