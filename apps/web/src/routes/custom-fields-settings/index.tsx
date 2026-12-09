/**
 * @file index.tsx
 * @description App Settings - Custom Fields route orchestrator matching custom-fields-settings.html.
 *
 * @module routes/custom-fields-settings/index
 */

import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { CustomFieldsTableView } from "@/features/settings/components/app/custom-fields/CustomFieldsTableView";

export default function CustomFieldsSettingsPage() {
  return (
    <SettingsLayout title="Custom Fields">
      <CustomFieldsTableView />
    </SettingsLayout>
  );
}
