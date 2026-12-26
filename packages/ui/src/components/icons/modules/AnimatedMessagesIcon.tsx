/**
 * @file AnimatedMessagesIcon.tsx
 * @description Proprietary animated icon representing Contact Messages & Email Settings (`messages`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedMessagesIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="messages" {...props}>
      <EloviraBrandDefs ids={ids} />

      <g className="elv-part-folder-fan">
        <rect
          x="7.6"
          y="5.2"
          width="16.8"
          height="10.8"
          rx="2"
          fill="var(--elv-icon-paper, #ffffff)"
          stroke="var(--elv-icon-ink, #1e3a8a)"
          strokeWidth="1.6"
        />
        <path
          d="M11.2 9.2h9.6"
          stroke="var(--elv-icon-stroke-blue, #2563eb)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>
      <rect
        x="4.8"
        y="10.8"
        width="22.4"
        height="15.8"
        rx="3"
        className="elv-part-active-halo"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
      />
      <path
        d="M5.6 12.2 16 19.6l10.4-7.4"
        stroke="var(--elv-icon-on-accent, #ffffff)"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </EloviraSvgCanvas>
  );
}
