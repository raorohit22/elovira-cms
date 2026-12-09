/**
 * @file index.tsx
 * @description Receptionist Notification Settings route matching receptionist-notification-settings.html.
 *
 * @module routes/receptionist-notification-settings/index
 */

import { ReceptionistSettingsLayout } from "@/features/receptionist-portal/settings/components/ReceptionistSettingsLayout";
import { ReceptionistNotificationSettingsForm } from "@/features/receptionist-portal/settings/components/ReceptionistNotificationSettingsForm";

export default function ReceptionistNotificationSettingsPage() {
  return (
    <ReceptionistSettingsLayout>
      <ReceptionistNotificationSettingsForm />
    </ReceptionistSettingsLayout>
  );
}
