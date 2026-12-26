/**
 * @file AnimatedMedicalRecordsIcon.tsx
 * @description Proprietary animated icon representing Medical Records & Patient Docs (`medical_records`).
 * Tabbed clinical dossier whose internal document record elevates smoothly when hovered.
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG layered clinical dossier folder with rising document sheet & medical cross. */
export function AnimatedMedicalRecordsIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="medical_records" {...props}>
      <EloviraBrandDefs ids={ids} />

      {/* Back folder tab silhouette */}
      <path
        d="M4.5 9.2A2.7 2.7 0 0 1 7.2 6.5h4.8l2 2.4h10.8a2.7 2.7 0 0 1 2.7 2.7v12.2a2.7 2.7 0 0 1-2.7 2.7H7.2a2.7 2.7 0 0 1-2.7-2.7V9.2z"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />

      {/* Middle clinical document sheet that fans upward smoothly on hover */}
      <g className="elv-part-folder-fan">
        <rect
          x="7.5"
          y="9.5"
          width="17"
          height="10.5"
          rx="2"
          fill="var(--elv-icon-paper, #ffffff)"
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.4"
        />
        <path
          d="M10.5 12.2h6.5"
          stroke="var(--elv-icon-stroke-teal, #0d9488)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>

      {/* Front beveled Royal Blue dossier pocket */}
      <rect
        x="4.5"
        y="13.8"
        width="23"
        height="12.7"
        rx="3"
        className="elv-part-active-halo"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />

      {/* Crisp medical cross emblem centered inside front pocket */}
      <path
        d="M16 17.5v5.2M13.4 20.1h5.2"
        className="elv-part-pulse"
        stroke="var(--elv-icon-on-accent, #ffffff)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </EloviraSvgCanvas>
  );
}
