/**
 * @file AnimatedSuppliersIcon.tsx
 * @description Proprietary animated icon representing Medical Suppliers & Vendors (`suppliers`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedSuppliersIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="suppliers" {...props}>
      <EloviraBrandDefs ids={ids} />

      <g className="elv-part-float">
        <rect
          x="4.5"
          y="7.8"
          width="14.2"
          height="13.4"
          rx="2.4"
          className="elv-part-active-halo"
          fill={`url(#${ids.blue})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.7"
        />
        <path
          d="M18.7 11.4h4.8l3.5 3.8v6h-8.3v-9.8Z"
          fill={`url(#${ids.indigo})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M11.6 12v4.6M9.3 14.3h4.6"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </g>
      <circle
        cx="9.8"
        cy="22.8"
        r="2.6"
        fill="var(--elv-icon-paper, #ffffff)"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />
      <circle
        cx="22.4"
        cy="22.8"
        r="2.6"
        fill="var(--elv-icon-paper, #ffffff)"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />
    </EloviraSvgCanvas>
  );
}
