/**
 * @file AnimatedAllergenIcon.tsx
 * @description Proprietary animated icon representing Allergens & Clinical Warnings (`allergens`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedAllergenIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="allergens" {...props}>
      <EloviraBrandDefs ids={ids} />

      <path
        d="M16 5.2L27 24.8a1.6 1.6 0 0 1-1.4 2.4H6.4A1.6 1.6 0 0 1 5 24.8L16 5.2Z"
        className="elv-part-active-halo"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <g className="elv-part-pulse">
        <path
          d="M16 12.2v6.2"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <circle cx="16" cy="22.4" r="1.35" fill="var(--elv-icon-accent-glow, #99f6e4)" />
      </g>
    </EloviraSvgCanvas>
  );
}
