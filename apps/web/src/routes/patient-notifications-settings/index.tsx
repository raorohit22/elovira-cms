/**
 * @file index.tsx
 * @description Patient Notification Settings route matching patient-notifications-settings.html.
 *
 * @module routes/patient-notifications-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { PatientSettingsLayout } from "@/features/patient-portal/settings/components/PatientSettingsLayout";
import { PatientNotificationSettingsForm } from "@/features/patient-portal/settings/components/PatientNotificationSettingsForm";

export const Route = createFileRoute("/patient-notifications-settings/")({
  component: PatientNotificationSettingsPage,
});

function PatientNotificationSettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Notification Settings" />
      <PatientSettingsLayout>
        <PatientNotificationSettingsForm />
      </PatientSettingsLayout>
    </div>
  );
}
