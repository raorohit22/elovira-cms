/**
 * @file AnimatedMastersIcon.tsx
 * @description Proprietary animated icon representing Centralized Master Data Hubs (`masters`).
 * Three-tier structured enterprise catalog stack with sequential wave lift on hover.
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG 3-tier enterprise MDM database stack with sequential layer lift on hover. */
export function AnimatedMastersIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="masters" {...props}>
      <EloviraBrandDefs ids={ids} />

      {/* Tier 3 (Foundational base plate) */}
      <g className="elv-part-stagger-3">
        <rect
          x="5.5"
          y="21"
          width="21"
          height="5.6"
          rx="2.6"
          fill={`url(#${ids.surface})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.65"
        />
        <circle cx="9.6" cy="23.8" r="1.05" fill="var(--elv-icon-stroke-indigo, #4f46e5)" />
        <path
          d="M13 23.8h9.2"
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.45"
          strokeLinecap="round"
          opacity="0.78"
        />
      </g>

      {/* Tier 2 (Domain taxonomy plate) */}
      <g className="elv-part-stagger-2">
        <rect
          x="5.5"
          y="13.2"
          width="21"
          height="5.6"
          rx="2.6"
          fill={`url(#${ids.indigo})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.65"
        />
        <circle cx="9.6" cy="16" r="1.05" fill="var(--elv-icon-on-accent, #ffffff)" />
        <path
          d="M13 16h8.2"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.92"
        />
      </g>

      {/* Tier 1 (Primary governance hub plate) */}
      <g className="elv-part-stagger-1">
        <rect
          x="5.5"
          y="5.4"
          width="21"
          height="5.6"
          rx="2.6"
          className="elv-part-active-halo"
          fill={`url(#${ids.blue})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.65"
        />
        <circle
          cx="9.6"
          cy="8.2"
          r="1.2"
          className="elv-part-pulse"
          fill="var(--elv-icon-accent-glow, #99f6e4)"
        />
        <path
          d="M13 8.2h9.2"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.55"
          strokeLinecap="round"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
