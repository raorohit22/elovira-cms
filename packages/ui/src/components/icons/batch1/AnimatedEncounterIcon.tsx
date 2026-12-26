/**
 * @file AnimatedEncounterIcon.tsx
 * @description Proprietary animated icon representing Clinical Encounters & Assessments (`encounters`).
 * Clipboard medical record with animated ECG waveform draw and live assessment indicator.
 */

import type { CSSProperties } from "react";
import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG clinical encounter clipboard with animated ECG trace draw on hover. */
export function AnimatedEncounterIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="encounters" {...props}>
      <EloviraBrandDefs ids={ids} />

      {/* Clipboard backing card */}
      <rect
        x="6"
        y="6"
        width="20"
        height="21.5"
        rx="3.8"
        fill={`url(#${ids.surface})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />

      {/* Clipboard metal/indigo top clasp */}
      <rect
        x="11.5"
        y="3.8"
        width="9"
        height="4.2"
        rx="2"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.5"
      />

      {/* Telemetry monitor strip */}
      <rect
        x="9"
        y="11"
        width="14"
        height="8.4"
        rx="2.4"
        fill="var(--elv-icon-paper, #ffffff)"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.35"
      />

      {/* Animated ECG waveform draw */}
      <path
        d="M9.7 15.4h2.1l1.4-2.8 1.9 5.3 1.7-4.1 1.2 1.6h4.2"
        className="elv-part-stroke-draw"
        style={{ "--elv-dash": 26 } as CSSProperties}
        stroke="var(--elv-icon-stroke-blue, #2563eb)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Clinical notes line & pulsing live vitals dot */}
      <path
        d="M9.5 23h7.5"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle
        cx="21.2"
        cy="23"
        r="2.1"
        className="elv-part-pulse elv-part-active-halo"
        fill="var(--elv-icon-stroke-teal, #0d9488)"
      />
    </EloviraSvgCanvas>
  );
}
