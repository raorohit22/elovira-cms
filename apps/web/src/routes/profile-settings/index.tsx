/**
 * @file index.tsx
 * @description Account Settings - Profile route orchestrator matching profile-settings.html.
 *
 * @module routes/profile-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { ProfileSettingsView } from "@/features/settings/components/account/profile/ProfileSettingsView";

export const Route = createFileRoute("/profile-settings/")({
  component: ProfileSettingsPage,
});

function ProfileSettingsPage() {
  return (
    <SettingsLayout title="Profile">
      <ProfileSettingsView />
    </SettingsLayout>
  );
}
