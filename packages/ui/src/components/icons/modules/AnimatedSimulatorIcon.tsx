/**
 * @file AnimatedSimulatorIcon.tsx
 * @description Proprietary animated icon representing IAM Policy Simulator (`simulator`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedSimulatorIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="simulator" {...props}>
      <EloviraBrandDefs ids={ids} />

      <path
        d="M16 4.6 6.2 8.4v7c0 6 4.2 10.7 9.8 12.2 5.6-1.5 9.8-6.2 9.8-12.2v-7L16 4.6Z"
        className="elv-part-active-halo"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <polygon
        points="13.5,11.6 21,15.8 13.5,20"
        className="elv-part-pulse"
        fill="var(--elv-icon-on-accent, #ffffff)"
        stroke="var(--elv-icon-on-accent, #ffffff)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </EloviraSvgCanvas>
  );
}
