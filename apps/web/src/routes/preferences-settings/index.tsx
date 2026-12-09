/**
 * @file index.tsx
 * @description Website Settings - Preferences route orchestrator matching preferences-settings.html.
 *
 * @module routes/preferences-settings/index
 */

import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { PreferencesSettingsView } from "@/features/settings/components/website/preferences/PreferencesSettingsView";

export default function PreferencesSettingsPage() {
  return (
    <SettingsLayout title="Preferences">
      <PreferencesSettingsView />
    </SettingsLayout>
  );
}
