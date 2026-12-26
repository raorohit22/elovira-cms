/**
 * @file AnimatedTemplatesIcon.tsx
 * @description Proprietary animated icon representing Document, Invoice, Email & SMS Templates (`templates`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedTemplatesIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="templates" {...props}>
      <EloviraBrandDefs ids={ids} />

      <rect
        x="5"
        y="4.8"
        width="22"
        height="22.4"
        rx="3.4"
        fill="var(--elv-icon-paper, #ffffff)"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />
      <rect
        x="8.2"
        y="8"
        width="15.6"
        height="5"
        rx="1.5"
        className="elv-part-stagger-1"
        fill={`url(#${ids.blue})`}
      />
      <rect
        x="8.2"
        y="15.2"
        width="7.2"
        height="8.6"
        rx="1.5"
        className="elv-part-stagger-2"
        fill={`url(#${ids.indigo})`}
      />
      <rect
        x="17.2"
        y="15.2"
        width="6.6"
        height="8.6"
        rx="1.5"
        className="elv-part-stagger-3"
        fill={`url(#${ids.teal})`}
      />
      <path
        d="M10.4 10.5h6.2"
        stroke="var(--elv-icon-on-accent, #ffffff)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </EloviraSvgCanvas>
  );
}
