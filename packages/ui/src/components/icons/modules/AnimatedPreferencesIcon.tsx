/**
 * @file AnimatedPreferencesIcon.tsx
 * @description Proprietary animated icon representing Preferences, App Metadata & Cache Controls (`preferences`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedPreferencesIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="preferences" {...props}>
      <EloviraBrandDefs ids={ids} />

      <path
        d="M5.5 9.5h21M5.5 16h21M5.5 22.5h21"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      <circle
        cx="11.5"
        cy="9.5"
        r="3"
        className="elv-part-stagger-1"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.6"
      />
      <circle
        cx="20.5"
        cy="16"
        r="3"
        className="elv-part-stagger-2"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.6"
      />
      <circle
        cx="13"
        cy="22.5"
        r="3"
        className="elv-part-stagger-3"
        fill={`url(#${ids.teal})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.6"
      />
    </EloviraSvgCanvas>
  );
}
