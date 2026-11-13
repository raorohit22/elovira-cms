/**
 * @file index.tsx
 * @description Other Settings - System Update route orchestrator matching system-update.html.
 *
 * Implements:
 * - Shared SettingsLayout wrapper with SettingsSidebar navigation
 * - SystemUpdateView with version status, check for updates, license key registration, and changelog
 * - Standardized enterprise tokens: rounded-xs cards, rounded-sm buttons, shadow-xs
 *
 * @module routes/system-update/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { SystemUpdateView } from "@/features/settings/components/system-update/SystemUpdateView";

export const Route = createFileRoute("/system-update/")({
  component: SystemUpdatePage,
});

function SystemUpdatePage() {
  return (
    <SettingsLayout title="System Update">
      <SystemUpdateView />
    </SettingsLayout>
  );
}
