/**
 * @file AnimatedCityIcon.tsx
 * @description Proprietary animated icon representing Cities & Municipal Districts (`cities`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedCityIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="cities" {...props}>
      <EloviraBrandDefs ids={ids} />

      <rect
        x="15.5"
        y="9.5"
        width="10.5"
        height="16.5"
        rx="2"
        className="elv-part-stagger-2"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.65"
      />
      <rect
        x="6"
        y="5.5"
        width="11.5"
        height="20.5"
        rx="2.2"
        className="elv-part-stagger-1 elv-part-active-halo"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.7"
      />
      <path
        d="M9.6 10h4.2M9.6 14h4.2M9.6 18h4.2M19.2 14h3.2M19.2 18h3.2"
        stroke="var(--elv-icon-on-accent, #ffffff)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M4.5 26h23"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </EloviraSvgCanvas>
  );
}
