/**
 * @file AnimatedTaxIcon.tsx
 * @description Proprietary animated icon representing Tax Categories & GST (`taxes`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedTaxIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="taxes" {...props}>
      <EloviraBrandDefs ids={ids} />

      <rect
        x="5.5"
        y="5.5"
        width="21"
        height="21"
        rx="5"
        className="elv-part-active-halo"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />
      <g className="elv-part-float">
        <path
          d="M11.4 20.6l9.2-9.2"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <circle cx="11.6" cy="11.8" r="2" className="elv-part-pulse" fill="var(--elv-icon-accent-glow, #99f6e4)" />
        <circle cx="20.4" cy="20.2" r="2" className="elv-part-pulse" fill="var(--elv-icon-on-accent, #ffffff)" />
      </g>
    </EloviraSvgCanvas>
  );
}
