/**
 * @file index.tsx
 * @description Other Settings - Storage route orchestrator matching storage-settings.html.
 *
 * Implements:
 * - Shared SettingsLayout wrapper with SettingsSidebar navigation
 * - StorageSettingsView with Local Storage and AWS S3 provider cards and modal configuration
 * - Standardized enterprise tokens: rounded-xs cards, rounded-sm buttons, shadow-xs
 *
 * @module routes/storage-settings/index
 */

import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { StorageSettingsView } from "@/features/settings/components/storage/StorageSettingsView";

export default function StorageSettingsPage() {
  return (
    <SettingsLayout title="Storage">
      <StorageSettingsView />
    </SettingsLayout>
  );
}
