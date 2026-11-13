/**
 * @file index.tsx
 * @description Receptionist Queue Preferences route matching receptionist-queue-preferences.html.
 *
 * @module routes/receptionist-queue-preferences/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { ReceptionistSettingsLayout } from "@/features/receptionist-portal/settings/components/ReceptionistSettingsLayout";
import { ReceptionistQueuePreferencesForm } from "@/features/receptionist-portal/settings/components/ReceptionistQueuePreferencesForm";

export const Route = createFileRoute("/receptionist-queue-preferences/")({
  component: ReceptionistQueuePreferencesPage,
});

function ReceptionistQueuePreferencesPage() {
  return (
    <ReceptionistSettingsLayout>
      <ReceptionistQueuePreferencesForm />
    </ReceptionistSettingsLayout>
  );
}
