/**
 * @file index.tsx
 * @description System Settings - SMS Gateways route orchestrator matching sms-gateways-settings.html.
 *
 * @module routes/sms-gateways-settings/index
 */

import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { SmsGatewaysView } from "@/features/settings/components/system/sms-gateways/SmsGatewaysView";

export default function SmsGatewaysSettingsPage() {
  return (
    <SettingsLayout title="SMS Gateways">
      <SmsGatewaysView />
    </SettingsLayout>
  );
}
