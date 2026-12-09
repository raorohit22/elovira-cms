/**
 * @file index.tsx
 * @description Pharmacist security settings route matching pharmacist-security-settings.html.
 *
 * @module routes/pharmacist-security-settings/index
 */

import { PharmacistSecuritySettingsForm } from "@/features/pharmacist-portal/settings/components/PharmacistSecuritySettingsForm";
import { PharmacistSettingsLayout } from "@/features/pharmacist-portal/settings/components/PharmacistSettingsLayout";

export default function PharmacistSecuritySettingsPage() {
  return (
    <PharmacistSettingsLayout>
      <PharmacistSecuritySettingsForm />
    </PharmacistSettingsLayout>
  );
}
