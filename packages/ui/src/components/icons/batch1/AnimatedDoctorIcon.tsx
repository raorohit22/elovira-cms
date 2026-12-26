/**
 * @file AnimatedDoctorIcon.tsx
 * @description Proprietary animated icon representing Clinicians, Doctors Directory & OPD (`doctors`).
 * White-coat clinician portrait with an anatomical neck-wrapped stethoscope draping forward onto the chest.
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG clinician portrait whose stethoscope wraps around the back of the neck and drapes forward. */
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

      {/* Clinician white-coat shoulders & torso */}
      <path
        d="M7.6 26.2c0-4.4 3.4-7.5 8.4-7.5s8.4 3.1 8.4 7.5"
        fill="var(--elv-icon-paper, #ffffff)"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Indigo coat collar lapel */}
      <path
        d="M13.3 18.8L16 23.8l2.7-5"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Behind-the-neck stethoscope loop (occluded in the center by the neck bridge below) */}
      <path
        d="M13.2 17.1c.9-1.3 4.7-1.3 5.6 0"
        stroke="var(--elv-icon-stroke-teal, #0d9488)"
        strokeWidth="1.75"
        strokeLinecap="round"
      />

      {/* Anatomical neck bridge connecting head cleanly to coat collar */}
      <rect
        x="14.1"
        y="13.8"
        width="3.8"
        height="4.9"
        rx="1.5"
        fill={`url(#${ids.indigo})`}
      />

      {/* Clinician head */}
      <circle
        cx="16"
        cy="10.4"
        r="3.9"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />

      {/* Left stethoscope strap emerging from behind the neck onto left coat front */}
      <path
        d="M13.3 17c-1.8 1.1-2 3.8-1.5 6.6"
        stroke="var(--elv-icon-stroke-teal, #0d9488)"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle
        cx="11.8"
        cy="23.9"
        r="1.35"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-cutout-border, #ffffff)"
        strokeWidth="1"
      />

      {/* Right stethoscope tubing & diaphragm bell emerging forward and swaying from collarbone */}
      <g transform="translate(18.7 17)">
        <g className="elv-part-clock-pivot elv-part-rock">
          <path
            d="M0 0c1.7 1.1 2.3 3 2.4 5.1"
            stroke="var(--elv-icon-stroke-teal, #0d9488)"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <circle
            cx="2.5"
            cy="5.4"
            r="2.4"
            fill={`url(#${ids.indigo})`}
            stroke="var(--elv-icon-cutout-border, #ffffff)"
            strokeWidth="1.35"
          />
          <circle
            cx="2.5"
            cy="5.4"
            r="0.95"
            className="elv-part-pulse"
            fill="var(--elv-icon-on-accent, #ffffff)"
          />
        </g>
      </g>
    </EloviraSvgCanvas>
  );
}
