/**
 * @file index.tsx
 * @description Website Settings - Preferences route orchestrator matching preferences-settings.html.
 *
 * @module routes/preferences-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { PreferencesSettingsView } from "@/features/settings/components/website/preferences/PreferencesSettingsView";

export const Route = createFileRoute("/preferences-settings/")({
  component: PreferencesSettingsPage,
});

function PreferencesSettingsPage() {
  return (
    <SettingsLayout title="Preferences">
      <PreferencesSettingsView />
    </SettingsLayout>
  );
}
