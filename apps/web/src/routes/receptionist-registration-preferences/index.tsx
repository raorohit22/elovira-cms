/**
 * @file index.tsx
 * @description Receptionist Registration Preferences route matching receptionist-registration-preferences.html.
 *
 * @module routes/receptionist-registration-preferences/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { ReceptionistSettingsLayout } from "@/features/receptionist-portal/settings/components/ReceptionistSettingsLayout";
import { ReceptionistRegistrationPreferencesForm } from "@/features/receptionist-portal/settings/components/ReceptionistRegistrationPreferencesForm";

export const Route = createFileRoute("/receptionist-registration-preferences/")({
  component: ReceptionistRegistrationPreferencesPage,
});

function ReceptionistRegistrationPreferencesPage() {
  return (
    <ReceptionistSettingsLayout>
      <ReceptionistRegistrationPreferencesForm />
    </ReceptionistSettingsLayout>
  );
}
