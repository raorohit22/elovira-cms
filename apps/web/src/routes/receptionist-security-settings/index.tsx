/**
 * @file index.tsx
 * @description Receptionist Security Settings route matching receptionist-security-settings.html.
 *
 * @module routes/receptionist-security-settings/index
 */

import { ReceptionistSettingsLayout } from "@/features/receptionist-portal/settings/components/ReceptionistSettingsLayout";
import { ReceptionistSecuritySettingsForm } from "@/features/receptionist-portal/settings/components/ReceptionistSecuritySettingsForm";

export default function ReceptionistSecuritySettingsPage() {
  return (
    <ReceptionistSettingsLayout>
      <ReceptionistSecuritySettingsForm />
    </ReceptionistSettingsLayout>
  );
}
