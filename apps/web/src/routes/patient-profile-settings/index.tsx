/**
 * @file index.tsx
 * @description Patient Profile Settings route matching patient-profile-settings.html.
 *
 * @module routes/patient-profile-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { PatientSettingsLayout } from "@/features/patient-portal/settings/components/PatientSettingsLayout";
import { PatientProfileSettingsForm } from "@/features/patient-portal/settings/components/PatientProfileSettingsForm";

export const Route = createFileRoute("/patient-profile-settings/")({
  component: PatientProfileSettingsPage,
});

function PatientProfileSettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Profile Settings" />
      <PatientSettingsLayout>
        <PatientProfileSettingsForm />
      </PatientSettingsLayout>
    </div>
  );
}
