/**
 * @file index.tsx
 * @description Nurse Password Settings route matching nurses-password-settings.html.
 *
 * @module routes/nurse-password-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { NurseSettingsLayout } from "@/features/nurse-portal/settings/components/NurseSettingsLayout";
import { NursePasswordSettingsForm } from "@/features/nurse-portal/settings/components/NursePasswordSettingsForm";

export const Route = createFileRoute("/nurse-password-settings/")({
  component: NursePasswordSettingsPage,
});

function NursePasswordSettingsPage() {
  return (
    <NurseSettingsLayout>
      <NursePasswordSettingsForm />
    </NurseSettingsLayout>
  );
}
