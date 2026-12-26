/**
 * @file AnimatedSetupIcon.tsx
 * @description Proprietary animated icon representing Global Setup & System Settings (`setup`).
 * Twin interlocking precision gears counter-rotating smoothly around their hubs.
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG dual interlocking configuration gears rotating in opposite directions on hover. */
export function AnimatedSetupIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="setup" {...props}>
      <EloviraBrandDefs ids={ids} />

      {/* Primary lower-left gear (clockwise) */}
      <g transform="translate(12.2 18.8)">
        <g className="elv-part-clock-pivot elv-part-spin">
          <path
            d="M0-8.2v1.8M0 6.4v1.8M-8.2 0h1.8M6.4 0h1.8M-5.8-5.8l1.3 1.3M4.5 4.5l1.3 1.3M5.8-5.8L4.5-4.5M-4.5 4.5l-1.3 1.3"
            stroke="var(--elv-icon-ink, #1e3a8a)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle
            cx="0"
            cy="0"
            r="6"
            className="elv-part-active-halo"
            fill={`url(#${ids.blue})`}
            stroke="var(--elv-icon-ink, #1e3a8a)"
            strokeWidth="1.65"
          />
          <circle cx="0" cy="0" r="2.1" fill="var(--elv-icon-on-accent, #ffffff)" />
        </g>
      </g>

      {/* Secondary upper-right precision gear (counter-clockwise) */}
      <g transform="translate(22 10)">
        <g className="elv-part-clock-pivot elv-part-spin-reverse">
          <path
            d="M0-6v1.4M0 4.6V6M-6 0h1.4M4.6 0H6M-4.2-4.2l1 1M3.2 3.2l1 1M4.2-4.2l-1 1M-3.2 3.2l-1 1"
            stroke="var(--elv-icon-ink, #1e3a8a)"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <circle
            cx="0"
            cy="0"
            r="4.2"
            fill={`url(#${ids.indigo})`}
            stroke="var(--elv-icon-ink, #1e3a8a)"
            strokeWidth="1.5"
          />
          <circle cx="0" cy="0" r="1.5" fill="var(--elv-icon-on-accent, #ffffff)" />
        </g>
      </g>
    </EloviraSvgCanvas>
  );
}
