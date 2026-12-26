/**
 * @file AnimatedRadiologyIcon.tsx
 * @description Proprietary animated icon representing Radiology & Medical Imaging (`radiology`).
 * Diagnostic radiograph viewer plate with a vertical telemetry scan beam sweeping smoothly.
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG X-ray plate with thoracic radiograph silhouette and vertical scan sweep. */
export function AnimatedRadiologyIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="radiology" {...props}>
      <EloviraBrandDefs ids={ids} />

      <rect
        x="5"
        y="5"
        width="22"
        height="22"
        rx="3.8"
        className="elv-part-active-halo"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />

      {/* Radiograph spine + ribcage silhouette */}
      <path
        d="M16 9.6v12.8M11.6 12.2c1.8 0 3.1.8 4.4.8s2.6-.8 4.4-.8M11 15.8c2 0 3.5.7 5 .7s3-.7 5-.7M12 19.4c1.6 0 2.8.6 4 .6s2.4-.6 4-.6"
        stroke="var(--elv-icon-on-accent, #ffffff)"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.72"
      />

      {/* Vertical scan laser sweep */}
      <rect
        x="7.6"
        y="15"
        width="16.8"
        height="2.1"
        rx="1.05"
        className="elv-part-scan"
        fill="var(--elv-icon-accent-glow, #99f6e4)"
      />
    </EloviraSvgCanvas>
  );
}
