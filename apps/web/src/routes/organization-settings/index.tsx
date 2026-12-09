/**
 * @file index.tsx
 * @description Website Settings - Organization route orchestrator matching organization-settings.html.
 *
 * @module routes/organization-settings/index
 */

import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { OrganizationSettingsView } from "@/features/settings/components/website/organization/OrganizationSettingsView";

export default function OrganizationSettingsPage() {
  return (
    <SettingsLayout title="Organization">
      <OrganizationSettingsView />
    </SettingsLayout>
  );
}
