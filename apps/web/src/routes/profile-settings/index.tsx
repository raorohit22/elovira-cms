/**
 * @file index.tsx
 * @description Account Settings - Profile route orchestrator matching profile-settings.html.
 *
 * @module routes/profile-settings/index
 */

import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { ProfileSettingsView } from "@/features/settings/components/account/profile/ProfileSettingsView";

export default function ProfileSettingsPage() {
  return (
    <SettingsLayout title="Profile">
      <ProfileSettingsView />
    </SettingsLayout>
  );
}
