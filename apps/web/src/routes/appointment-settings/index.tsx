/**
 * @file index.tsx
 * @description Clinic Settings - Appointment route orchestrator matching appointment-settings.html.
 *
 * @module routes/appointment-settings/index
 */

import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { AppointmentSettingsView } from "@/features/settings/components/clinic/appointment/AppointmentSettingsView";

export default function AppointmentSettingsPage() {
  return (
    <SettingsLayout title="Appointment Settings">
      <AppointmentSettingsView />
    </SettingsLayout>
  );
}
