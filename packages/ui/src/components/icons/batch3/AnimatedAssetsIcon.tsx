/**
 * @file AnimatedAssetsIcon.tsx
 * @description Proprietary animated icon representing Medical Devices & Hardware Assets (`assets`).
 * Clinical equipment telemetry monitor seated above an Indigo hardware chassis.
 */

import type { CSSProperties } from "react";
import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG biomedical device workstation with live screen trace animation. */
export function AnimatedAssetsIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="assets" {...props}>
      <EloviraBrandDefs ids={ids} />

      {/* Top telemetry screen */}
      <rect
        x="6.5"
        y="5"
        width="19"
        height="10.2"
        rx="2.6"
        className="elv-part-active-halo"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.7"
      />
      <path
        d="M9.8 10.1h12.4"
        className="elv-part-stroke-draw"
        style={{ "--elv-dash": 16 } as CSSProperties}
        stroke="var(--elv-icon-accent-glow, #99f6e4)"
        strokeWidth="1.85"
        strokeLinecap="round"
      />

      {/* Bottom workstation bay */}
      <rect
        x="4.5"
        y="17"
        width="23"
        height="10"
        rx="2.8"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.7"
      />
      <rect
        x="10.5"
        y="20.8"
        width="11"
        height="2.4"
        rx="1.2"
        className="elv-part-pulse"
        fill="var(--elv-icon-on-accent, #ffffff)"
      />
    </EloviraSvgCanvas>
  );
}
