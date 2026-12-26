/**
 * @file AnimatedBankIcon.tsx
 * @description Proprietary animated icon representing Bank Accounts & Treasury Vaults (`bank`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedBankIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="bank" {...props}>
      <EloviraBrandDefs ids={ids} />

      <path
        d="M16 4.8 4.8 11.2h22.4L16 4.8Z"
        className="elv-part-float"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="8.8" r="1.35" className="elv-part-pulse" fill="var(--elv-icon-on-accent, #ffffff)" />
      <path
        d="M8.5 11.5v11.2M13.5 11.5v11.2M18.5 11.5v11.2M23.5 11.5v11.2"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <rect
        x="4.8"
        y="22.8"
        width="22.4"
        height="4"
        rx="1.5"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.65"
      />
    </EloviraSvgCanvas>
  );
}
