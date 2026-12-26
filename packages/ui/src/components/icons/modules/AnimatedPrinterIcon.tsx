/**
 * @file AnimatedPrinterIcon.tsx
 * @description Proprietary animated icon representing Enterprise Print Defaults (`printer`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedPrinterIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="printer" {...props}>
      <EloviraBrandDefs ids={ids} />

      <rect
        x="9.5"
        y="4.8"
        width="13"
        height="6.2"
        rx="1.5"
        fill="var(--elv-icon-paper, #ffffff)"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.65"
      />
      <rect
        x="4.5"
        y="10.4"
        width="23"
        height="11.2"
        rx="3"
        className="elv-part-active-halo"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />
      <g className="elv-part-folder-fan">
        <rect
          x="9.5"
          y="17.8"
          width="13"
          height="9.4"
          rx="1.6"
          fill="var(--elv-icon-paper, #ffffff)"
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.65"
        />
        <path
          d="M12.2 21.4h7.6M12.2 24h5.2"
          stroke="var(--elv-icon-stroke-blue, #2563eb)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>
      <circle cx="22.8" cy="14" r="1.35" className="elv-part-pulse" fill="var(--elv-icon-on-accent, #ffffff)" />
    </EloviraSvgCanvas>
  );
}
