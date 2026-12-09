/**
 * @file index.tsx
 * @description Pharmacist password settings route matching pharmacist-password-settings.html.
 *
 * @module routes/pharmacist-password-settings/index
 */

import { PharmacistPasswordSettingsForm } from "@/features/pharmacist-portal/settings/components/PharmacistPasswordSettingsForm";
import { PharmacistSettingsLayout } from "@/features/pharmacist-portal/settings/components/PharmacistSettingsLayout";

export default function PharmacistPasswordSettingsPage() {
  return (
    <PharmacistSettingsLayout>
      <PharmacistPasswordSettingsForm />
    </PharmacistSettingsLayout>
  );
}
