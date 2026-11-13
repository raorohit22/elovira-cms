/**
 * @file index.tsx
 * @description System Settings - Email Templates route orchestrator matching email-templates-settings.html.
 *
 * @module routes/email-templates-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { EmailTemplatesTableView } from "@/features/settings/components/system/email-templates/EmailTemplatesTableView";

export const Route = createFileRoute("/email-templates-settings/")({
  component: EmailTemplatesSettingsPage,
});

function EmailTemplatesSettingsPage() {
  return (
    <SettingsLayout title="Email Templates">
      <EmailTemplatesTableView />
    </SettingsLayout>
  );
}
