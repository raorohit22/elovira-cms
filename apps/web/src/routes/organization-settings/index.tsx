/**
 * @file index.tsx
 * @description Website Settings - Organization route orchestrator matching organization-settings.html.
 *
 * @module routes/organization-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { OrganizationSettingsView } from "@/features/settings/components/website/organization/OrganizationSettingsView";

export const Route = createFileRoute("/organization-settings/")({
  component: OrganizationSettingsPage,
});

function OrganizationSettingsPage() {
  return (
    <SettingsLayout title="Organization">
      <OrganizationSettingsView />
    </SettingsLayout>
  );
}
