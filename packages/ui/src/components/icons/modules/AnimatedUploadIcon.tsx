/**
 * @file AnimatedUploadIcon.tsx
 * @description Proprietary animated icon representing Report Uploads & Software Updates (`upload`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedUploadIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="upload" {...props}>
      <EloviraBrandDefs ids={ids} />

      <path
        d="M5.2 19.8v4.2a2.6 2.6 0 0 0 2.6 2.6h16.4a2.6 2.6 0 0 0 2.6-2.6v-4.2"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g className="elv-part-float">
        <rect
          x="9.5"
          y="4.8"
          width="13"
          height="14.5"
          rx="3"
          className="elv-part-active-halo"
          fill={`url(#${ids.blue})`}
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.7"
        />
        <path
          d="M16 16.2V8.6M12.6 11.8L16 8.4l3.4 3.4"
          stroke="var(--elv-icon-on-accent, #ffffff)"
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </EloviraSvgCanvas>
  );
}
