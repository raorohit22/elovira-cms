/**
 * @file index.tsx
 * @description Receptionist Profile Settings route matching receptionist-profile-settings.html.
 *
 * @module routes/receptionist-profile-settings/index
 */

import { ReceptionistSettingsLayout } from "@/features/receptionist-portal/settings/components/ReceptionistSettingsLayout";
import { ReceptionistProfileSettingsForm } from "@/features/receptionist-portal/settings/components/ReceptionistProfileSettingsForm";

export default function ReceptionistProfileSettingsPage() {
  return (
    <ReceptionistSettingsLayout>
      <ReceptionistProfileSettingsForm />
    </ReceptionistSettingsLayout>
  );
}
