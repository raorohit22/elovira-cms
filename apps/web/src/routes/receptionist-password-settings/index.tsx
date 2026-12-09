/**
 * @file index.tsx
 * @description Receptionist Password Settings route matching receptionist-password-settings.html.
 *
 * @module routes/receptionist-password-settings/index
 */

import { ReceptionistSettingsLayout } from "@/features/receptionist-portal/settings/components/ReceptionistSettingsLayout";
import { ReceptionistPasswordSettingsForm } from "@/features/receptionist-portal/settings/components/ReceptionistPasswordSettingsForm";

export default function ReceptionistPasswordSettingsPage() {
  return (
    <ReceptionistSettingsLayout>
      <ReceptionistPasswordSettingsForm />
    </ReceptionistSettingsLayout>
  );
}
