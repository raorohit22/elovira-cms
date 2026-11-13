/**
 * @file index.tsx
 * @description Nurse Profile Settings route matching nurses-profile-settings.html.
 *
 * @module routes/nurse-profile-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { NurseSettingsLayout } from "@/features/nurse-portal/settings/components/NurseSettingsLayout";
import { NurseProfileSettingsForm } from "@/features/nurse-portal/settings/components/NurseProfileSettingsForm";

export const Route = createFileRoute("/nurse-profile-settings/")({
  component: NurseProfileSettingsPage,
});

function NurseProfileSettingsPage() {
  return (
    <NurseSettingsLayout>
      <NurseProfileSettingsForm />
    </NurseSettingsLayout>
  );
}
