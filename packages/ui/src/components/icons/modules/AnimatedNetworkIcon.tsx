/**
 * @file AnimatedNetworkIcon.tsx
 * @description Proprietary animated icon representing Trusted Networks & System Integrations (`network`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedNetworkIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="network" {...props}>
      <EloviraBrandDefs ids={ids} />

      <path
        d="M16 15 9 8.5M16 15l7-6.5M16 15v9"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      <circle
        cx="8.5"
        cy="8.2"
        r="3.1"
        className="elv-part-stagger-1"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.55"
      />
      <circle
        cx="23.5"
        cy="8.2"
        r="3.1"
        className="elv-part-stagger-2"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.55"
      />
      <circle
        cx="16"
        cy="24.2"
        r="3.1"
        className="elv-part-stagger-3"
        fill={`url(#${ids.teal})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.55"
      />
      <circle
        cx="16"
        cy="15"
        r="4.2"
        className="elv-part-pulse"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.65"
      />
      <circle cx="16" cy="15" r="1.4" fill="var(--elv-icon-on-accent, #ffffff)" />
    </EloviraSvgCanvas>
  );
}
