/**
 * @file index.tsx
 * @description Doctor Portal Notification Settings route matching doctors-notification-settings.html.
 *
 * @module routes/doctors-notification-settings/index
 */

import { PageHeader } from "@/components/common/PageHeader";
import { DoctorSettingsLayout } from "@/features/doctor-portal/settings/components/DoctorSettingsLayout";
import { AccountNotificationsView } from "@/features/settings/components/account/notifications/AccountNotificationsView";

export default function DoctorNotificationSettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Doctor Settings" />
      <DoctorSettingsLayout>
        <AccountNotificationsView />
      </DoctorSettingsLayout>
    </div>
  );
}
