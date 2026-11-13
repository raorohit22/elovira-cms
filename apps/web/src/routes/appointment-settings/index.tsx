/**
 * @file index.tsx
 * @description Clinic Settings - Appointment route orchestrator matching appointment-settings.html.
 *
 * @module routes/appointment-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { AppointmentSettingsView } from "@/features/settings/components/clinic/appointment/AppointmentSettingsView";

export const Route = createFileRoute("/appointment-settings/")({
  component: AppointmentSettingsPage,
});

function AppointmentSettingsPage() {
  return (
    <SettingsLayout title="Appointment Settings">
      <AppointmentSettingsView />
    </SettingsLayout>
  );
}
