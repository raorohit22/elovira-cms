/**
 * @file AnimatedProcedureIcon.tsx
 * @description Proprietary animated icon representing Clinical Procedures & Interventions (`procedures`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedProcedureIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="procedures" {...props}>
      <EloviraBrandDefs ids={ids} />

      <g transform="translate(16 16) rotate(-42)">
        <g className="elv-part-capsule">
          <path d="M-11 0h4.2" stroke="var(--elv-icon-ink, #1e3a8a)" strokeWidth="1.7" strokeLinecap="round" />
          <rect
            x="-6.8"
            y="-3.4"
            width="13.6"
            height="6.8"
            rx="1.8"
            className="elv-part-active-halo"
            fill={`url(#${ids.blue})`}
            stroke="var(--elv-icon-ink, #1e3a8a)"
            strokeWidth="1.65"
          />
          <path
            d="M-2.8 -3.2v2.4M0.6 -3.2v2.4M4 -3.2v2.4"
            stroke="var(--elv-icon-on-accent, #ffffff)"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path
            d="M6.8 0h3.6M10.4-3v6"
            stroke="var(--elv-icon-stroke-teal, #0d9488)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
      </g>
    </EloviraSvgCanvas>
  );
}
