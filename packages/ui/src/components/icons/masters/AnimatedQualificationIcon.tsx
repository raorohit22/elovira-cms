/**
 * @file AnimatedQualificationIcon.tsx
 * @description Proprietary animated icon representing Medical Qualifications (`qualifications`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedQualificationIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="qualifications" {...props}>
      <EloviraBrandDefs ids={ids} />

      <path
        d="M9 15.2v5.4c0 2 3.1 3.6 7 3.6s7-1.6 7-3.6v-5.4"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <g className="elv-part-float">
        <path
          d="M4.2 12.5L16 6.8l11.8 5.7L16 18.2 4.2 12.5Z"
          className="elv-part-active-halo"
          fill={`url(#${ids.blue})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M25.5 13.8v6"
          stroke="var(--elv-icon-stroke-teal, #0d9488)"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <circle cx="25.5" cy="20.6" r="1.4" className="elv-part-pulse" fill={`url(#${ids.teal})`} />
      </g>
    </EloviraSvgCanvas>
  );
}
