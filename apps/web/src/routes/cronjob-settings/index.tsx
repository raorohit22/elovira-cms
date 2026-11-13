/**
 * @file index.tsx
 * @description Other Settings - Cronjob route orchestrator matching cronjob-settings.html.
 *
 * Implements:
 * - Shared SettingsLayout wrapper with SettingsSidebar navigation
 * - CronjobSettingsView with link input, execution interval tags, and scheduler status
 * - Standardized enterprise tokens: rounded-xs cards, rounded-sm buttons, shadow-xs
 *
 * @module routes/cronjob-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { CronjobSettingsView } from "@/features/settings/components/cronjob/CronjobSettingsView";

export const Route = createFileRoute("/cronjob-settings/")({
  component: CronjobSettingsPage,
});

function CronjobSettingsPage() {
  return (
    <SettingsLayout title="Cronjob">
      <CronjobSettingsView />
    </SettingsLayout>
  );
}
