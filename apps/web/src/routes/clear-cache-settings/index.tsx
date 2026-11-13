/**
 * @file index.tsx
 * @description Other Settings - Clear Cache route orchestrator matching clear-cache-settings.html.
 *
 * Implements:
 * - Shared SettingsLayout wrapper with SettingsSidebar navigation
 * - ClearCacheSettingsView with cache categories, metrics breakdown, and interactive clearance trigger
 * - Standardized enterprise tokens: rounded-xs cards, rounded-sm buttons, shadow-xs
 *
 * @module routes/clear-cache-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { ClearCacheSettingsView } from "@/features/settings/components/clear-cache/ClearCacheSettingsView";

export const Route = createFileRoute("/clear-cache-settings/")({
  component: ClearCacheSettingsPage,
});

function ClearCacheSettingsPage() {
  return (
    <SettingsLayout title="Clear Cache">
      <ClearCacheSettingsView />
    </SettingsLayout>
  );
}
