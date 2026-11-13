/**
 * @file index.tsx
 * @description App Settings - Custom Fields route orchestrator matching custom-fields-settings.html.
 *
 * @module routes/custom-fields-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { CustomFieldsTableView } from "@/features/settings/components/app/custom-fields/CustomFieldsTableView";

export const Route = createFileRoute("/custom-fields-settings/")({
  component: CustomFieldsSettingsPage,
});

function CustomFieldsSettingsPage() {
  return (
    <SettingsLayout title="Custom Fields">
      <CustomFieldsTableView />
    </SettingsLayout>
  );
}
