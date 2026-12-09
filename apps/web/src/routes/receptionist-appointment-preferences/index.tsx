/**
 * @file index.tsx
 * @description Receptionist Appointment Preferences route matching receptionist-appointment-preferences.html.
 *
 * @module routes/receptionist-appointment-preferences/index
 */

import { ReceptionistSettingsLayout } from "@/features/receptionist-portal/settings/components/ReceptionistSettingsLayout";
import { ReceptionistAppointmentPreferencesForm } from "@/features/receptionist-portal/settings/components/ReceptionistAppointmentPreferencesForm";

export default function ReceptionistAppointmentPreferencesPage() {
  return (
    <ReceptionistSettingsLayout>
      <ReceptionistAppointmentPreferencesForm />
    </ReceptionistSettingsLayout>
  );
}
