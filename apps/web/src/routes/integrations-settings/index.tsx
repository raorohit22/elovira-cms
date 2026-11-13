/**
 * @file index.tsx
 * @description Account Settings - Integrations route orchestrator matching integrations-settings.html.
 *
 * @module routes/integrations-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { IntegrationsView } from "@/features/settings/components/account/integrations/IntegrationsView";

export const Route = createFileRoute("/integrations-settings/")({
  component: IntegrationsSettingsPage,
});

function IntegrationsSettingsPage() {
  return (
    <SettingsLayout title="Integrations">
      <IntegrationsView />
    </SettingsLayout>
  );
}
