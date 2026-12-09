/**
 * @file index.tsx
 * @description Nurse Blood Pressure Monitoring route matching blood-pressure.html.
 *
 * @module routes/nurse-blood-pressure/index
 */

import { NurseBloodPressureView } from "@/features/nurse-portal/vitals/components/NurseBloodPressureView";

export default function NurseBloodPressurePage() {
  return <NurseBloodPressureView />;
}
