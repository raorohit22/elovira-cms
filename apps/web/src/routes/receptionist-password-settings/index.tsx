/**
 * @file index.tsx
 * @description Receptionist Password Settings route matching receptionist-password-settings.html.
 *
 * @module routes/receptionist-password-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { ReceptionistSettingsLayout } from "@/features/receptionist-portal/settings/components/ReceptionistSettingsLayout";
import { ReceptionistPasswordSettingsForm } from "@/features/receptionist-portal/settings/components/ReceptionistPasswordSettingsForm";

export const Route = createFileRoute("/receptionist-password-settings/")({
  component: ReceptionistPasswordSettingsPage,
});

function ReceptionistPasswordSettingsPage() {
  return (
    <ReceptionistSettingsLayout>
      <ReceptionistPasswordSettingsForm />
    </ReceptionistSettingsLayout>
  );
}
