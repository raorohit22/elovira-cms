/**
 * @file index.tsx
 * @description Nurse Oxygen Level Monitoring route matching oxygen-level.html.
 *
 * @module routes/nurse-oxygen-level/index
 */

import { NurseOxygenLevelView } from "@/features/nurse-portal/vitals/components/NurseOxygenLevelView";

export default function NurseOxygenLevelPage() {
  return <NurseOxygenLevelView />;
}
