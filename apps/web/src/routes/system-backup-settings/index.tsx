/**
 * @file index.tsx
 * @description Other Settings - System Backup route orchestrator matching system-backup-settings.html.
 *
 * Implements:
 * - Shared SettingsLayout wrapper with SettingsSidebar navigation
 * - SystemBackupSettingsView with backup archives table, generation modal, and deletion flow
 * - Standardized enterprise tokens: rounded-xs cards, rounded-sm buttons, shadow-xs
 *
 * @module routes/system-backup-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { SystemBackupSettingsView } from "@/features/settings/components/system-backup/SystemBackupSettingsView";

export const Route = createFileRoute("/system-backup-settings/")({
  component: SystemBackupSettingsPage,
});

function SystemBackupSettingsPage() {
  return (
    <SettingsLayout title="System Backup">
      <SystemBackupSettingsView />
    </SettingsLayout>
  );
}
