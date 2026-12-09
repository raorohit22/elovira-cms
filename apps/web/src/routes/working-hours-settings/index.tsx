/**
 * @file index.tsx
 * @description Clinic Settings - Working Hours route orchestrator matching working-hours-settings.html.
 *
 * @module routes/working-hours-settings/index
 */

import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { WorkingHoursSettingsView } from "@/features/settings/components/clinic/working-hours/WorkingHoursSettingsView";

export default function WorkingHoursSettingsPage() {
  return (
    <SettingsLayout title="Working Hours">
      <WorkingHoursSettingsView />
    </SettingsLayout>
  );
}
