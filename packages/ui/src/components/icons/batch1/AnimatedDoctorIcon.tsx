/**
 * @file AnimatedDoctorIcon.tsx
 * @description Proprietary animated icon representing Clinicians, Doctors Directory & OPD (`doctors`).
 * White-coat clinician portrait paired with a swaying stethoscope tubing & chest bell accent.
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG clinician portrait with draped stethoscope bell rocking gently on hover. */
export function AnimatedDoctorIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="doctors" {...props}>
      <EloviraBrandDefs ids={ids} />

      {/* Tonal surface backdrop */}
      <circle
        cx="16"
        cy="16"
        r="12"
        className="elv-part-active-halo"
        fill={`url(#${ids.surface})`}
      />

      {/* Clinician coat torso */}
      <path
        d="M7.8 26.2c0-4.3 3.4-7.2 8.2-7.2s8.2 2.9 8.2 7.2"
        fill="var(--elv-icon-paper, #ffffff)"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Indigo coat collar lapel */}
      <path
        d="M13 19.2L16 23.8l3-4.6"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Clinician head */}
      <circle
        cx="16"
        cy="10.8"
        r="4"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />

      {/* Draped stethoscope loop + swaying chest-piece bell */}
      <g className="elv-part-rock">
        <path
          d="M11.6 19.4c0 3.3 2.1 5.1 4.4 5.1 2 0 3.8-.9 4.9-2.8"
          stroke="var(--elv-icon-stroke-teal, #0d9488)"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <circle
          cx="21.6"
          cy="20.4"
          r="2.4"
          fill={`url(#${ids.indigo})`}
          stroke="var(--elv-icon-cutout-border, #ffffff)"
          strokeWidth="1.35"
        />
        <circle
          cx="21.6"
          cy="20.4"
          r="0.95"
          className="elv-part-pulse"
          fill="var(--elv-icon-on-accent, #ffffff)"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
