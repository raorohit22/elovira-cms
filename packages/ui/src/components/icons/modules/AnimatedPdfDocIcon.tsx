/**
 * @file AnimatedPdfDocIcon.tsx
 * @description Proprietary animated icon representing PDF Settings & Legal Specifications (`pdf_doc`).
 */

import type { CSSProperties } from "react";
import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedPdfDocIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="pdf_doc" {...props}>
      <EloviraBrandDefs ids={ids} />

      <path
        d="M6.5 4.8h12.2l6.8 6.8v15.6a2.4 2.4 0 0 1-2.4 2.4H8.9a2.4 2.4 0 0 1-2.4-2.4V4.8Z"
        className="elv-part-active-halo"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M18.7 4.8v5.2a1.6 1.6 0 0 0 1.6 1.6h5.2"
        fill={`url(#${ids.indigo})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M10.5 16h10.8M10.5 20.2h7.4"
        className="elv-part-stroke-draw"
        style={{ "--elv-dash": 22 } as CSSProperties}
        stroke="var(--elv-icon-on-accent, #ffffff)"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle cx="20.6" cy="22.8" r="2.1" className="elv-part-pulse" fill="var(--elv-icon-accent-glow, #99f6e4)" />
    </EloviraSvgCanvas>
  );
}
