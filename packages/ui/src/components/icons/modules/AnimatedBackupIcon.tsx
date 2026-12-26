/**
 * @file AnimatedBackupIcon.tsx
 * @description Proprietary animated icon representing System Backup & Disaster Recovery (`backup`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedBackupIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="backup" {...props}>
      <EloviraBrandDefs ids={ids} />

      <path
        d="M9.4 22.8H23a4.4 4.4 0 0 0 .8-8.7A6.4 6.4 0 0 0 11.6 11a5.2 5.2 0 0 0-2.2 11.8Z"
        className="elv-part-active-halo"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <g className="elv-part-float">
        <path
          d="M16 12.2 11.6 14v3.4c0 2.8 1.9 5 4.4 5.8 2.5-.8 4.4-3 4.4-5.8V14L16 12.2Z"
          fill={`url(#${ids.teal})`}
          stroke="var(--elv-icon-cutout-border, #ffffff)"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M14.2 17.5l1.3 1.3 2.5-2.6"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.55"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
