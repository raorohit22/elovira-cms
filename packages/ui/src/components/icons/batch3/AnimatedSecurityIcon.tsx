/**
 * @file AnimatedSecurityIcon.tsx
 * @description Proprietary animated icon representing Security Center, IP Control & Logs (`security`).
 * Enterprise security shield housing an anchored lock body and live threat pulse node.
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG security governance shield with elevated lock and live pulse dot. */
export function AnimatedSecurityIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="security" {...props}>
      <EloviraBrandDefs ids={ids} />

      <path
        d="M16 4.5l9.5 3.6v6.8c0 5.9-4.1 10.7-9.5 12.6-5.4-1.9-9.5-6.7-9.5-12.6V8.1L16 4.5Z"
        className="elv-part-active-halo"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />

      <g className="elv-part-float">
        <path
          d="M13 14.5v-1.8a3 3 0 0 1 6 0v1.8"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <rect
          x="11.2"
          y="14.4"
          width="9.6"
          height="7.4"
          rx="2"
          fill="var(--elv-icon-on-accent, #ffffff)"
        />
        <circle
          cx="16"
          cy="18.1"
          r="1.35"
          className="elv-part-pulse"
          fill={`url(#${ids.teal})`}
        />
      </g>
    </EloviraSvgCanvas>
  );
}
