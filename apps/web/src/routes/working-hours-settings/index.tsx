/**
 * @file index.tsx
 * @description Clinic Settings - Working Hours route orchestrator matching working-hours-settings.html.
 *
 * @module routes/working-hours-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { WorkingHoursSettingsView } from "@/features/settings/components/clinic/working-hours/WorkingHoursSettingsView";

export const Route = createFileRoute("/working-hours-settings/")({
  component: WorkingHoursSettingsPage,
});

function WorkingHoursSettingsPage() {
  return (
    <SettingsLayout title="Working Hours">
      <WorkingHoursSettingsView />
    </SettingsLayout>
  );
}
