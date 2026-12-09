/**
 * @file index.tsx
 * @description Website Settings - Maintenance Mode route orchestrator matching maintenance-mode-settings.html.
 *
 * @module routes/maintenance-mode-settings/index
 */

import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { MaintenanceModeSettingsView } from "@/features/settings/components/website/maintenance/MaintenanceModeSettingsView";

export default function MaintenanceModeSettingsPage() {
  return (
    <SettingsLayout title="Maintenance Mode">
      <MaintenanceModeSettingsView />
    </SettingsLayout>
  );
}
