/**
 * @file index.tsx
 * @description Account Settings - Notifications route orchestrator matching notifications-settings.html.
 *
 * @module routes/notifications-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { AccountNotificationsView } from "@/features/settings/components/account/notifications/AccountNotificationsView";

export const Route = createFileRoute("/notifications-settings/")({
  component: NotificationsSettingsPage,
});

function NotificationsSettingsPage() {
  return (
    <SettingsLayout title="Notifications">
      <AccountNotificationsView />
    </SettingsLayout>
  );
}
