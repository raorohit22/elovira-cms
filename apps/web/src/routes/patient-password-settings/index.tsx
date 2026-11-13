/**
 * @file index.tsx
 * @description Patient Password Settings route matching patient-password-settings.html.
 *
 * @module routes/patient-password-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { PatientSettingsLayout } from "@/features/patient-portal/settings/components/PatientSettingsLayout";
import { PatientPasswordSettingsForm } from "@/features/patient-portal/settings/components/PatientPasswordSettingsForm";

export const Route = createFileRoute("/patient-password-settings/")({
  component: PatientPasswordSettingsPage,
});

function PatientPasswordSettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Change Password" />
      <PatientSettingsLayout>
        <PatientPasswordSettingsForm />
      </PatientSettingsLayout>
    </div>
  );
}
