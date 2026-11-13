/**
 * @file index.tsx
 * @description Nurse Blood Pressure Monitoring route matching blood-pressure.html.
 *
 * @module routes/nurse-blood-pressure/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { NurseBloodPressureView } from "@/features/nurse-portal/vitals/components/NurseBloodPressureView";

export const Route = createFileRoute("/nurse-blood-pressure/")({
  component: NurseBloodPressurePage,
});

function NurseBloodPressurePage() {
  return <NurseBloodPressureView />;
}
