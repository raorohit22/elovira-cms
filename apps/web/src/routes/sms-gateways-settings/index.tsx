/**
 * @file index.tsx
 * @description System Settings - SMS Gateways route orchestrator matching sms-gateways-settings.html.
 *
 * @module routes/sms-gateways-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { SmsGatewaysView } from "@/features/settings/components/system/sms-gateways/SmsGatewaysView";

export const Route = createFileRoute("/sms-gateways-settings/")({
  component: SmsGatewaysSettingsPage,
});

function SmsGatewaysSettingsPage() {
  return (
    <SettingsLayout title="SMS Gateways">
      <SmsGatewaysView />
    </SettingsLayout>
  );
}
