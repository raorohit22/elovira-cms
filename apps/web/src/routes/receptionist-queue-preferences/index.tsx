/**
 * @file index.tsx
 * @description Receptionist Queue Preferences route matching receptionist-queue-preferences.html.
 *
 * @module routes/receptionist-queue-preferences/index
 */

import { ReceptionistSettingsLayout } from "@/features/receptionist-portal/settings/components/ReceptionistSettingsLayout";
import { ReceptionistQueuePreferencesForm } from "@/features/receptionist-portal/settings/components/ReceptionistQueuePreferencesForm";

export default function ReceptionistQueuePreferencesPage() {
  return (
    <ReceptionistSettingsLayout>
      <ReceptionistQueuePreferencesForm />
    </ReceptionistSettingsLayout>
  );
}
