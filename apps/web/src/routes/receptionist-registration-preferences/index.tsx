/**
 * @file index.tsx
 * @description Receptionist Registration Preferences route matching receptionist-registration-preferences.html.
 *
 * @module routes/receptionist-registration-preferences/index
 */

import { ReceptionistSettingsLayout } from "@/features/receptionist-portal/settings/components/ReceptionistSettingsLayout";
import { ReceptionistRegistrationPreferencesForm } from "@/features/receptionist-portal/settings/components/ReceptionistRegistrationPreferencesForm";

export default function ReceptionistRegistrationPreferencesPage() {
  return (
    <ReceptionistSettingsLayout>
      <ReceptionistRegistrationPreferencesForm />
    </ReceptionistSettingsLayout>
  );
}
