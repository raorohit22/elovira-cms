/**
 * @file index.tsx
 * @description Doctor Portal Password Settings route matching doctors-password-settings.html.
 *
 * @module routes/doctors-password-settings/index
 */

import { PageHeader } from "@/components/common/PageHeader";
import { DoctorSettingsLayout } from "@/features/doctor-portal/settings/components/DoctorSettingsLayout";
import { DoctorPasswordSettingsForm } from "@/features/doctor-portal/settings/components/DoctorPasswordSettingsForm";

export default function DoctorPasswordSettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Doctor Settings" />
      <DoctorSettingsLayout>
        <DoctorPasswordSettingsForm />
      </DoctorSettingsLayout>
    </div>
  );
}
