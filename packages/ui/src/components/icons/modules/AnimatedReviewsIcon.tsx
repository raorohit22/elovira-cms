/**
 * @file AnimatedReviewsIcon.tsx
 * @description Proprietary animated icon representing Patient Feedback & Clinical Reviews (`reviews`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedReviewsIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="reviews" {...props}>
      <EloviraBrandDefs ids={ids} />

      <path
        d="M5.5 7.5A3.2 3.2 0 0 1 8.7 4.3h14.6a3.2 3.2 0 0 1 3.2 3.2v11.6a3.2 3.2 0 0 1-3.2 3.2h-8l-5 4.4v-4.4H8.7a3.2 3.2 0 0 1-3.2-3.2V7.5Z"
        className="elv-part-active-halo"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M16 7.8l1.65 3.3 3.65.53-2.64 2.57.62 3.62L16 16.1l-3.28 1.72.62-3.62-2.64-2.57 3.65-.53L16 7.8Z"
        className="elv-part-float"
        fill="var(--elv-icon-on-accent, #ffffff)"
        stroke="var(--elv-icon-on-accent, #ffffff)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </EloviraSvgCanvas>
  );
}
