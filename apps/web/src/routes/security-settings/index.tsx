/**
 * @file index.tsx
 * @description Account Settings - Security route orchestrator matching security-settings.html.
 *
 * @module routes/security-settings/index
 */

import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { SecuritySettingsView } from "@/features/settings/components/account/security/SecuritySettingsView";

export default function SecuritySettingsPage() {
  return (
    <SettingsLayout title="Security">
      <SecuritySettingsView />
    </SettingsLayout>
  );
}
