/**
 * @file AnimatedLanguagesIcon.tsx
 * @description Proprietary animated icon representing Multi-Language Settings (`languages`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedLanguagesIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="languages" {...props}>
      <EloviraBrandDefs ids={ids} />

      <rect
        x="12.5"
        y="12"
        width="14.5"
        height="14.5"
        rx="3"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.7"
      />
      <g className="elv-part-float">
        <rect
          x="5"
          y="5.5"
          width="14.8"
          height="14.8"
          rx="3"
          className="elv-part-active-halo"
          fill={`url(#${ids.blue})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.7"
        />
        <path
          d="M9.6 15.8L12.4 9l2.8 6.8M10.4 13.8h4"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <path
        d="M17.5 19.2h5.2M20.1 17v4.4"
        stroke="var(--elv-icon-on-accent, #ffffff)"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
    </EloviraSvgCanvas>
  );
}
