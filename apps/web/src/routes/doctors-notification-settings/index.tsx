/**
 * @file index.tsx
 * @description Doctor Portal Notification Settings route matching doctors-notification-settings.html.
 *
 * @module routes/doctors-notification-settings/index
 */

import { PageHeader } from "@/components/common/PageHeader";
import { DoctorSettingsLayout } from "@/features/doctor-portal/settings/components/DoctorSettingsLayout";
import { DoctorNotificationSettingsForm } from "@/features/doctor-portal/settings/components/DoctorNotificationSettingsForm";

export default function DoctorNotificationSettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Doctor Settings" />
      <DoctorSettingsLayout>
        <DoctorNotificationSettingsForm />
      </DoctorSettingsLayout>
    </div>
  );
}
