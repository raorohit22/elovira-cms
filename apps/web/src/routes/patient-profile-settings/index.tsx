/**
 * @file index.tsx
 * @description Patient Profile Settings route matching patient-profile-settings.html.
 *
 * @module routes/patient-profile-settings/index
 */

import { PageHeader } from "@/components/common/PageHeader";
import { PatientSettingsLayout } from "@/features/patient-portal/settings/components/PatientSettingsLayout";
import { PatientProfileSettingsForm } from "@/features/patient-portal/settings/components/PatientProfileSettingsForm";

export default function PatientProfileSettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Profile Settings" />
      <PatientSettingsLayout>
        <PatientProfileSettingsForm />
      </PatientSettingsLayout>
    </div>
  );
}
