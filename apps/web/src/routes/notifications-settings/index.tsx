/**
 * @file index.tsx
 * @description Account Settings - Notifications route orchestrator matching notifications-settings.html.
 *
 * @module routes/notifications-settings/index
 */

import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { AccountNotificationsView } from "@/features/settings/components/account/notifications/AccountNotificationsView";

export default function NotificationsSettingsPage() {
  return (
    <SettingsLayout title="Notifications">
      <AccountNotificationsView />
    </SettingsLayout>
  );
}
