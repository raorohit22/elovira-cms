/**
 * @file AnimatedSpreadsheetIcon.tsx
 * @description Proprietary animated icon representing Excel & CSV Export Settings (`spreadsheet`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedSpreadsheetIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="spreadsheet" {...props}>
      <EloviraBrandDefs ids={ids} />

      <rect
        x="4.8"
        y="5.5"
        width="22.4"
        height="21"
        rx="3.2"
        fill="var(--elv-icon-paper, #ffffff)"
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />
      <path
        d="M5.4 11.4h21.2M5.4 16.8h21.2M5.4 22.2h21.2M12.2 11.4v14.8"
        stroke="var(--elv-icon-stroke-blue, #2563eb)"
        strokeWidth="1.5"
      />
      <rect
        x="16.5"
        y="16.5"
        width="10.8"
        height="10.2"
        rx="2.6"
        className="elv-part-float"
        fill={`url(#${ids.teal})`}
        stroke="var(--elv-icon-cutout-border, #ffffff)"
        strokeWidth="1.5"
      />
      <path
        d="M19.8 23.2l4.2-4.2M21 19h3v3"
        className="elv-part-float"
        stroke="var(--elv-icon-on-accent, #ffffff)"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </EloviraSvgCanvas>
  );
}
