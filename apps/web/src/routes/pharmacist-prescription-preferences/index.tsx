/**
 * @file index.tsx
 * @description Pharmacist prescription preferences route matching pharmacist-prescription-preferences.html.
 *
 * @module routes/pharmacist-prescription-preferences/index
 */

import { PharmacistPrescriptionPreferencesForm } from "@/features/pharmacist-portal/settings/components/PharmacistPrescriptionPreferencesForm";
import { PharmacistSettingsLayout } from "@/features/pharmacist-portal/settings/components/PharmacistSettingsLayout";

export default function PharmacistPrescriptionPreferencesPage() {
  return (
    <PharmacistSettingsLayout>
      <PharmacistPrescriptionPreferencesForm />
    </PharmacistSettingsLayout>
  );
}
