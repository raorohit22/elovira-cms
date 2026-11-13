/**
 * @file index.tsx
 * @description Nurse Oxygen Level Monitoring route matching oxygen-level.html.
 *
 * @module routes/nurse-oxygen-level/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { NurseOxygenLevelView } from "@/features/nurse-portal/vitals/components/NurseOxygenLevelView";

export const Route = createFileRoute("/nurse-oxygen-level/")({
  component: NurseOxygenLevelPage,
});

function NurseOxygenLevelPage() {
  return <NurseOxygenLevelView />;
}
