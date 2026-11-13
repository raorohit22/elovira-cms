/**
 * @file index.tsx
 * @description Nurse Notification Settings route matching nurses-notification-settings.html.
 *
 * @module routes/nurse-notification-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { NurseSettingsLayout } from "@/features/nurse-portal/settings/components/NurseSettingsLayout";
import { NurseNotificationSettingsForm } from "@/features/nurse-portal/settings/components/NurseNotificationSettingsForm";

export const Route = createFileRoute("/nurse-notification-settings/")({
  component: NurseNotificationSettingsPage,
});

function NurseNotificationSettingsPage() {
  return (
    <NurseSettingsLayout>
      <NurseNotificationSettingsForm />
    </NurseSettingsLayout>
  );
}
