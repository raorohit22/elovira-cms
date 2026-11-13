/**
 * @file index.tsx
 * @description Receptionist Notification Settings route matching receptionist-notification-settings.html.
 *
 * @module routes/receptionist-notification-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { ReceptionistSettingsLayout } from "@/features/receptionist-portal/settings/components/ReceptionistSettingsLayout";
import { ReceptionistNotificationSettingsForm } from "@/features/receptionist-portal/settings/components/ReceptionistNotificationSettingsForm";

export const Route = createFileRoute("/receptionist-notification-settings/")({
  component: ReceptionistNotificationSettingsPage,
});

function ReceptionistNotificationSettingsPage() {
  return (
    <ReceptionistSettingsLayout>
      <ReceptionistNotificationSettingsForm />
    </ReceptionistSettingsLayout>
  );
}
