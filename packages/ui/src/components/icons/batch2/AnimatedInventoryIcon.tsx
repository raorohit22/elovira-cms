/**
 * @file AnimatedInventoryIcon.tsx
 * @description Proprietary animated icon representing Medical Stock & Inventory (`inventory`).
 * Stacked clinical warehouse cartons rising in staggered order on hover.
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG stacked medical supply cartons with staggered lift on hover. */
export function AnimatedInventoryIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="inventory" {...props}>
      <EloviraBrandDefs ids={ids} />

      {/* Base twin stock crates */}
      <g className="elv-part-stagger-2">
        <rect
          x="4.5"
          y="16.2"
          width="10.2"
          height="9.8"
          rx="2.2"
          fill={`url(#${ids.indigo})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.65"
        />
        <path
          d="M8.4 16.2v3.2h2.4v-3.2"
          fill="var(--elv-icon-on-accent, #ffffff)"
          opacity="0.85"
        />

        <rect
          x="17.3"
          y="16.2"
          width="10.2"
          height="9.8"
          rx="2.2"
          fill={`url(#${ids.surface})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.65"
        />
        <path
          d="M21.2 16.2v3.2h2.4v-3.2"
          fill="var(--elv-icon-stroke-indigo, #4f46e5)"
        />
      </g>

      {/* Top primary supply carton */}
      <g className="elv-part-stagger-1">
        <rect
          x="10.6"
          y="5.6"
          width="10.8"
          height="9.2"
          rx="2.2"
          className="elv-part-active-halo"
          fill={`url(#${ids.blue})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.65"
        />
        <path
          d="M14.7 5.6v3.2h2.6V5.6"
          fill="var(--elv-icon-on-accent, #ffffff)"
        />
        <circle
          cx="18.6"
          cy="12"
          r="1.1"
          className="elv-part-pulse"
          fill="var(--elv-icon-accent-glow, #99f6e4)"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
