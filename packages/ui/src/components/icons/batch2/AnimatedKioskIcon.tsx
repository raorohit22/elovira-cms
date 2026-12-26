/**
 * @file AnimatedKioskIcon.tsx
 * @description Proprietary animated icon representing Self-Service Check-In Kiosk (`kiosk`).
 * Standing clinic touchscreen terminal dispensing an animated check-in token pass.
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG self-service kiosk terminal with animated check-in ticket pass. */
export function AnimatedKioskIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="kiosk" {...props}>
      <EloviraBrandDefs ids={ids} />

      {/* Terminal body */}
      <rect
        x="6.5"
        y="4.5"
        width="17"
        height="19.5"
        rx="3.4"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />

      {/* Touchscreen monitor */}
      <rect
        x="9.2"
        y="7.2"
        width="11.6"
        height="8.6"
        rx="1.8"
        fill="var(--elv-icon-paper, #ffffff)"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.35"
      />
      <path
        d="M15 9.6v3.8M13.1 11.5h3.8"
        stroke="var(--elv-icon-stroke-blue, #2563eb)"
        strokeWidth="1.75"
        strokeLinecap="round"
      />

      {/* Dispenser slot */}
      <path
        d="M10.5 18.8h9"
        stroke="var(--elv-icon-on-accent, #ffffff)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Dispensed check-in pass */}
      <g className="elv-part-float">
        <rect
          x="19"
          y="16.2"
          width="8.2"
          height="10.2"
          rx="2"
          className="elv-part-active-halo"
          fill={`url(#${ids.teal})`}
          stroke="var(--elv-icon-cutout-border, #ffffff)"
          strokeWidth="1.35"
        />
        <path
          d="M21.2 20h3.8M21.2 22.8h2.6"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.45"
          strokeLinecap="round"
        />
      </g>

      {/* Pedestal base */}
      <path
        d="M10.5 27.5h9.5M15 24v3.5"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </EloviraSvgCanvas>
  );
}
