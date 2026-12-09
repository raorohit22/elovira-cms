/**
 * @file index.tsx
 * @description Nurse Password Settings route matching nurses-password-settings.html.
 *
 * @module routes/nurse-password-settings/index
 */

import { NurseSettingsLayout } from "@/features/nurse-portal/settings/components/NurseSettingsLayout";
import { NursePasswordSettingsForm } from "@/features/nurse-portal/settings/components/NursePasswordSettingsForm";

export default function NursePasswordSettingsPage() {
  return (
    <NurseSettingsLayout>
      <NursePasswordSettingsForm />
    </NurseSettingsLayout>
  );
}
