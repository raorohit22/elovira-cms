/**
 * @file AnimatedAppearanceIcon.tsx
 * @description Proprietary animated icon representing Appearance & Personalization (`appearance`).
 * Enterprise design palette housing Royal Blue, Indigo, and Teal swatches with tilting stylus.
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

/** Custom SVG color palette board with multi-token brand swatches and gently rocking brush. */
export function AnimatedAppearanceIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="appearance" {...props}>
      <EloviraBrandDefs ids={ids} />

      <path
        d="M16 4.8C9.6 4.8 4.8 9.6 4.8 15.8c0 5.5 4 9.8 9.2 9.8h1.5a2 2 0 0 0 2-2c0-.6-.2-1.1-.5-1.5-.3-.4-.4-1.2.4-1.7.8-.5 2.1-.6 3.5-.6 3.6 0 6.3-2.4 6.3-5.8 0-5.2-4.8-9.2-11.2-9.2Z"
        className="elv-part-active-halo"
        fill={`url(#${ids.surface})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.7"
      />

      <circle cx="10.2" cy="14" r="1.9" fill={`url(#${ids.blue})`} />
      <circle cx="15" cy="10.2" r="1.9" fill={`url(#${ids.indigo})`} />
      <circle cx="20.6" cy="13.2" r="1.9" className="elv-part-pulse" fill={`url(#${ids.teal})`} />

      {/* Stylus / brush tilting subtly on hover */}
      <g transform="translate(21 22) rotate(-35)">
        <g className="elv-part-rock">
          <rect
            x="-1.8"
            y="-4.6"
            width="3.6"
            height="9.2"
            rx="1.6"
            fill={`url(#${ids.blue})`}
            stroke="var(--elv-icon-ink, #1e3a8a)"
            strokeWidth="1.4"
          />
          <circle cx="0" cy="-2.2" r="0.8" fill="var(--elv-icon-on-accent, #ffffff)" />
        </g>
      </g>
    </EloviraSvgCanvas>
  );
}
