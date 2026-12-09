/**
 * @file index.tsx
 * @description Account Settings - Integrations route orchestrator matching integrations-settings.html.
 *
 * @module routes/integrations-settings/index
 */

import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { IntegrationsView } from "@/features/settings/components/account/integrations/IntegrationsView";

export default function IntegrationsSettingsPage() {
  return (
    <SettingsLayout title="Integrations">
      <IntegrationsView />
    </SettingsLayout>
  );
}
