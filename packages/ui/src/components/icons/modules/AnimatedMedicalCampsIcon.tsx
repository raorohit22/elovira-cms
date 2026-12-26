/**
 * @file AnimatedMedicalCampsIcon.tsx
 * @description Proprietary animated icon representing Medical Outreach Camps (`medical_camps`).
 */

import { EloviraBrandDefs, EloviraSvgCanvas, useIconDefIds } from "../icon-primitives";
import type { AnimatedIconProps } from "../icon-types";

export function AnimatedMedicalCampsIcon(props: AnimatedIconProps) {
  const ids = useIconDefIds();

  return (
    <EloviraSvgCanvas iconKey="medical_camps" {...props}>
      <EloviraBrandDefs ids={ids} />

      <path
        d="M16 5.5 4.8 18.2V26h22.4v-7.8L16 5.5Z"
        className="elv-part-active-halo"
        fill={`url(#${ids.blue})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M12.8 26v-5.8a3.2 3.2 0 0 1 6.4 0V26"
        fill={`url(#${ids.surface})`}
        stroke="var(--elv-icon-ink, #1e3a8a)"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path
        d="M16 10.6v4.6M13.7 12.9h4.6"
        className="elv-part-float"
        stroke="var(--elv-icon-on-accent, #ffffff)"
        strokeWidth="1.95"
        strokeLinecap="round"
      />
    </EloviraSvgCanvas>
  );
}
