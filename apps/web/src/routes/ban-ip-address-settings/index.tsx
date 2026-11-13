/**
 * @file index.tsx
 * @description Other Settings - Ban IP Address route orchestrator matching ban-ip-address-settings.html.
 *
 * Implements:
 * - Shared SettingsLayout wrapper with SettingsSidebar navigation
 * - BanIpAddressSettingsView with banned IPs table, addition/edition modals, and deletion flow
 * - Standardized enterprise tokens: rounded-xs cards, rounded-sm buttons, shadow-xs
 *
 * @module routes/ban-ip-address-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { BanIpAddressSettingsView } from "@/features/settings/components/ban-ip/BanIpAddressSettingsView";

export const Route = createFileRoute("/ban-ip-address-settings/")({
  component: BanIpAddressSettingsPage,
});

function BanIpAddressSettingsPage() {
  return (
    <SettingsLayout title="Ban IP Address">
      <BanIpAddressSettingsView />
    </SettingsLayout>
  );
}
