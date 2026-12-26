/**
 * @file AnimatedBloodGroupIcon.tsx
 * @description Proprietary animated icon representing Blood Groups & Hematology (`blood_groups`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedBloodGroupIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="blood_groups" {...props}>
      <EloviraBrandDefs ids={ids} />

      <g className="elv-part-heartbeat">
        <path
          d="M16 4.8S8.2 13.5 8.2 19.4a7.8 7.8 0 0 0 15.6 0C23.8 13.5 16 4.8 16 4.8Z"
          className="elv-part-active-halo"
          fill={`url(#${ids.indigo})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M16 15.8v5.6M13.2 18.6h5.6"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.95"
          strokeLinecap="round"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
