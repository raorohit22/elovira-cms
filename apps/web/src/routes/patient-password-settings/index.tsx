/**
 * @file index.tsx
 * @description Patient Password Settings route matching patient-password-settings.html.
 *
 * @module routes/patient-password-settings/index
 */

import { PageHeader } from "@/components/common/PageHeader";
import { PatientSettingsLayout } from "@/features/patient-portal/settings/components/PatientSettingsLayout";
import { PatientPasswordSettingsForm } from "@/features/patient-portal/settings/components/PatientPasswordSettingsForm";

export default function PatientPasswordSettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Change Password" />
      <PatientSettingsLayout>
        <PatientPasswordSettingsForm />
      </PatientSettingsLayout>
    </div>
  );
}
