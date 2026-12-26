/**
 * @file AnimatedSpecimenIcon.tsx
 * @description Proprietary animated icon representing Laboratory Specimen Types (`specimens`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedSpecimenIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="specimens" {...props}>
      <EloviraBrandDefs ids={ids} />

      <g transform="translate(16 16) rotate(24)">
        <g className="elv-part-rock">
          <path
            d="M-3.4-9.5h6.8v15a3.4 3.4 0 0 1-6.8 0v-15Z"
            fill={`url(#${ids.surface})`}
            stroke="var(--elv-icon-ink, #1e3a8a)"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M-3.2 -1.2h6.4v6.7a3.2 3.2 0 0 1-6.4 0v-6.7Z"
            className="elv-part-active-halo"
            fill={`url(#${ids.teal})`}
          />
          <path
            d="M-5 -9.5h10"
            stroke="var(--elv-icon-ink, #1e3a8a)"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <circle cx="0" cy="2.6" r="1.05" className="elv-part-pulse" fill="var(--elv-icon-on-accent, #ffffff)" />
        </g>
      </g>
    </EloviraSvgCanvas>
  );
}
