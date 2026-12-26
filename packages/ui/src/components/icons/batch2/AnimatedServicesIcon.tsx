/**
 * @file AnimatedServicesIcon.tsx
 * @description Proprietary animated icon representing Clinic Services & Tariffs (`services`).
 * Rotating clinical gear cog housing a calm high-contrast medical cross crest.
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG clinical service gear rotating smoothly around a stationary medical cross. */
export function AnimatedServicesIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="services" {...props}>
      <EloviraBrandDefs ids={ids} />

      <g transform="translate(16 16)">
        <g className="elv-part-clock-pivot elv-part-spin">
          <path
            d="M0-11.2v2.4M0 8.8v2.4M-11.2 0h2.4M8.8 0h2.4M-7.9-7.9l1.7 1.7M6.2 6.2l1.7 1.7M7.9-7.9L6.2-6.2M-6.2 6.2l-1.7 1.7"
            stroke="var(--elv-icon-ink, #1e3a8a)"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <circle
            cx="0"
            cy="0"
            r="8.4"
            className="elv-part-active-halo"
            fill={`url(#${ids.blue})`}
            stroke="var(--elv-icon-ink, #1e3a8a)"
            strokeWidth="1.75"
          />
        </g>
      </g>

      <path
        d="M16 12.6v6.8M12.6 16h6.8"
        className="elv-part-pulse"
        stroke="var(--elv-icon-on-accent, #ffffff)"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </EloviraSvgCanvas>
  );
}
