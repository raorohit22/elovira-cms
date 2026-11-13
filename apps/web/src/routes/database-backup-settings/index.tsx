/**
 * @file index.tsx
 * @description Other Settings - Database Backup route orchestrator matching database-backup-settings.html.
 *
 * Implements:
 * - Shared SettingsLayout wrapper with SettingsSidebar navigation
 * - DatabaseBackupSettingsView with SQL dump table, generation modal, and deletion flow
 * - Standardized enterprise tokens: rounded-xs cards, rounded-sm buttons, shadow-xs
 *
 * @module routes/database-backup-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { DatabaseBackupSettingsView } from "@/features/settings/components/database-backup/DatabaseBackupSettingsView";

export const Route = createFileRoute("/database-backup-settings/")({
  component: DatabaseBackupSettingsPage,
});

function DatabaseBackupSettingsPage() {
  return (
    <SettingsLayout title="Database Backup">
      <DatabaseBackupSettingsView />
    </SettingsLayout>
  );
}
