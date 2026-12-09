/**
 * @file index.tsx
 * @description System Settings - Email Settings route orchestrator matching email-settings.html.
 *
 * @module routes/email-settings/index
 */

import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { EmailSettingsView } from "@/features/settings/components/system/email-settings/EmailSettingsView";

export default function EmailSettingsPage() {
  return (
    <SettingsLayout title="Email Settings">
      <EmailSettingsView />
    </SettingsLayout>
  );
}
