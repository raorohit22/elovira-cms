/**
 * @file AnimatedSpecialtyIcon.tsx
 * @description Proprietary animated icon representing Medical Specialties (`specialties`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedSpecialtyIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="specialties" {...props}>
      <EloviraBrandDefs ids={ids} />

      <g className="elv-part-stagger-2">
        <path
          d="M11.8 18.2l-2 9 6.2-3 6.2 3-2-9"
          fill={`url(#${ids.indigo})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </g>
      <g className="elv-part-float">
        <circle
          cx="16"
          cy="12.5"
          r="7.4"
          className="elv-part-active-halo"
          fill={`url(#${ids.blue})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.7"
        />
        <path
          d="M16 9.4v6.2M12.9 12.5h6.2"
          className="elv-part-pulse"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
