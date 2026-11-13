/**
 * @file index.tsx
 * @description Receptionist Appointment Preferences route matching receptionist-appointment-preferences.html.
 *
 * @module routes/receptionist-appointment-preferences/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { ReceptionistSettingsLayout } from "@/features/receptionist-portal/settings/components/ReceptionistSettingsLayout";
import { ReceptionistAppointmentPreferencesForm } from "@/features/receptionist-portal/settings/components/ReceptionistAppointmentPreferencesForm";

export const Route = createFileRoute("/receptionist-appointment-preferences/")({
  component: ReceptionistAppointmentPreferencesPage,
});

function ReceptionistAppointmentPreferencesPage() {
  return (
    <ReceptionistSettingsLayout>
      <ReceptionistAppointmentPreferencesForm />
    </ReceptionistSettingsLayout>
  );
}
