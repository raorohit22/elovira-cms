/**
 * @file index.tsx
 * @description Nurse Patient Care Preferences route matching nurses-patient-care-preferences.html.
 *
 * @module routes/nurse-patient-care-preferences/index
 */

import { NurseSettingsLayout } from "@/features/nurse-portal/settings/components/NurseSettingsLayout";
import { NursePatientCarePreferencesForm } from "@/features/nurse-portal/settings/components/NursePatientCarePreferencesForm";

export default function NursePatientCarePreferencesPage() {
  return (
    <NurseSettingsLayout>
      <NursePatientCarePreferencesForm />
    </NurseSettingsLayout>
  );
}
