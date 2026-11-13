/**
 * @file index.tsx
 * @description Receptionist Profile Settings route matching receptionist-profile-settings.html.
 *
 * @module routes/receptionist-profile-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { ReceptionistSettingsLayout } from "@/features/receptionist-portal/settings/components/ReceptionistSettingsLayout";
import { ReceptionistProfileSettingsForm } from "@/features/receptionist-portal/settings/components/ReceptionistProfileSettingsForm";

export const Route = createFileRoute("/receptionist-profile-settings/")({
  component: ReceptionistProfileSettingsPage,
});

function ReceptionistProfileSettingsPage() {
  return (
    <ReceptionistSettingsLayout>
      <ReceptionistProfileSettingsForm />
    </ReceptionistSettingsLayout>
  );
}
