/**
 * @file index.tsx
 * @description System Settings - SMS Templates route orchestrator matching sms-templates-settings.html.
 *
 * @module routes/sms-templates-settings/index
 */

import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { SmsTemplatesTableView } from "@/features/settings/components/system/sms-templates/SmsTemplatesTableView";

export default function SmsTemplatesSettingsPage() {
  return (
    <SettingsLayout title="SMS Templates">
      <SmsTemplatesTableView />
    </SettingsLayout>
  );
}
