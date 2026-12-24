/**
 * @file index.tsx
 * @description Nurse Notification Settings route matching nurses-notification-settings.html.
 *
 * @module routes/nurse-notification-settings/index
 */

import { NurseSettingsLayout } from "@/features/nurse-portal/settings/components/NurseSettingsLayout";
import { AccountNotificationsView } from "@/features/settings/components/account/notifications/AccountNotificationsView";

export default function NurseNotificationSettingsPage() {
  return (
    <NurseSettingsLayout>
      <AccountNotificationsView />
    </NurseSettingsLayout>
  );
}
