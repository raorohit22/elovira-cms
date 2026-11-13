/**
 * @file index.tsx
 * @description Doctor Portal Profile Settings route matching doctors-profile-settings.html.
 *
 * @module routes/doctors-profile-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { DoctorSettingsLayout } from "@/features/doctor-portal/settings/components/DoctorSettingsLayout";
import { DoctorProfileSettingsForm } from "@/features/doctor-portal/settings/components/DoctorProfileSettingsForm";

export const Route = createFileRoute("/doctors-profile-settings/")({
  component: DoctorProfileSettingsPage,
});

function DoctorProfileSettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Doctor Settings" />
      <DoctorSettingsLayout>
        <DoctorProfileSettingsForm />
      </DoctorSettingsLayout>
    </div>
  );
}
