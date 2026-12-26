/**
 * @file AnimatedRolesIcon.tsx
 * @description Proprietary animated icon representing RBAC Roles & Permissions (`roles`).
 * Governance role crest shield with an illuminated verification checkmark node.
 */

import type { CSSProperties } from "react";
import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG RBAC role governance shield with pulsing authority crown/check. */
export function AnimatedRolesIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="roles" {...props}>
      <EloviraBrandDefs ids={ids} />

      <path
        d="M16 4.5l9.5 3.6v6.8c0 5.9-4.1 10.7-9.5 12.6-5.4-1.9-9.5-6.7-9.5-12.6V8.1L16 4.5Z"
        className="elv-part-active-halo"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />

      <circle
        cx="16"
        cy="13.2"
        r="2.4"
        className="elv-part-pulse"
        fill="var(--elv-icon-accent-glow, #99f6e4)"
      />

      <path
        d="M11.6 19.6l3 2.7 5.8-5.6"
        className="elv-part-stroke-draw"
        style={{ "--elv-dash": 16 } as CSSProperties}
        stroke="var(--elv-icon-on-accent, #ffffff)"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </EloviraSvgCanvas>
  );
}
