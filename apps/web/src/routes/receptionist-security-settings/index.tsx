/**
 * @file index.tsx
 * @description Receptionist Security Settings route matching receptionist-security-settings.html.
 *
 * @module routes/receptionist-security-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { ReceptionistSettingsLayout } from "@/features/receptionist-portal/settings/components/ReceptionistSettingsLayout";
import { ReceptionistSecuritySettingsForm } from "@/features/receptionist-portal/settings/components/ReceptionistSecuritySettingsForm";

export const Route = createFileRoute("/receptionist-security-settings/")({
  component: ReceptionistSecuritySettingsPage,
});

function ReceptionistSecuritySettingsPage() {
  return (
    <ReceptionistSettingsLayout>
      <ReceptionistSecuritySettingsForm />
    </ReceptionistSettingsLayout>
  );
}
