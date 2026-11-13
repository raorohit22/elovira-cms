/**
 * @file index.tsx
 * @description Account Settings - Security route orchestrator matching security-settings.html.
 *
 * @module routes/security-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { SecuritySettingsView } from "@/features/settings/components/account/security/SecuritySettingsView";

export const Route = createFileRoute("/security-settings/")({
  component: SecuritySettingsPage,
});

function SecuritySettingsPage() {
  return (
    <SettingsLayout title="Security">
      <SecuritySettingsView />
    </SettingsLayout>
  );
}
