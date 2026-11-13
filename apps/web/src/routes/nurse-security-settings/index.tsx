/**
 * @file index.tsx
 * @description Nurse Security Settings route matching nurses-security-settings.html.
 *
 * @module routes/nurse-security-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { NurseSettingsLayout } from "@/features/nurse-portal/settings/components/NurseSettingsLayout";
import { NurseSecuritySettingsForm } from "@/features/nurse-portal/settings/components/NurseSecuritySettingsForm";

export const Route = createFileRoute("/nurse-security-settings/")({
  component: NurseSecuritySettingsPage,
});

function NurseSecuritySettingsPage() {
  return (
    <NurseSettingsLayout>
      <NurseSecuritySettingsForm />
    </NurseSettingsLayout>
  );
}
