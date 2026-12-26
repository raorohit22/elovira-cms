/**
 * @file AnimatedTelehealthIcon.tsx
 * @description Proprietary animated icon representing Online Consultations / Telehealth (`telehealth`).
 * Telemedicine video frame showing remote clinician + animated broadcast status beacon.
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG telemedicine video call screen with pulsing live consultation dot. */
export function AnimatedTelehealthIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="telehealth" {...props}>
      <EloviraBrandDefs ids={ids} />

      {/* Display frame */}
      <rect
        x="4"
        y="7"
        width="17.5"
        height="15"
        rx="3.4"
        fill={`url(#${ids.surface})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />

      {/* Remote clinician inside screen */}
      <circle
        cx="12.75"
        cy="12.2"
        r="2.4"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.4"
      />
      <path
        d="M8.6 19.6c0-2.1 1.8-3.6 4.15-3.6s4.15 1.5 4.15 3.6"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.45"
        strokeLinecap="round"
      />

      {/* Camera lens wedge */}
      <path
        d="M21.5 11.4l5.8-2.9v12l-5.8-2.9v-6.2Z"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />

      {/* Stand neck + foot */}
      <path
        d="M12.75 22v3.5M8.8 25.5h7.9"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
        strokeLinecap="round"
      />

      {/* Live consultation signal dot */}
      <circle
        cx="25.2"
        cy="6.8"
        r="2.3"
        className="elv-part-pulse elv-part-active-halo"
        fill={`url(#${ids.teal})`}
        stroke="var(--elv-icon-cutout-border, #ffffff)"
        strokeWidth="1.2"
      />
    </EloviraSvgCanvas>
  );
}
