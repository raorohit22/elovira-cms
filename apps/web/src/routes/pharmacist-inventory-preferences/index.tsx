/**
 * @file index.tsx
 * @description Pharmacist inventory preferences route matching pharmacist-inventory-preferences.html.
 *
 * @module routes/pharmacist-inventory-preferences/index
 */

import { PharmacistInventoryPreferencesForm } from "@/features/pharmacist-portal/settings/components/PharmacistInventoryPreferencesForm";
import { PharmacistSettingsLayout } from "@/features/pharmacist-portal/settings/components/PharmacistSettingsLayout";

export default function PharmacistInventoryPreferencesPage() {
  return (
    <PharmacistSettingsLayout>
      <PharmacistInventoryPreferencesForm />
    </PharmacistSettingsLayout>
  );
}
