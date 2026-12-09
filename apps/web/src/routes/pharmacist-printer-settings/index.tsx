/**
 * @file index.tsx
 * @description Pharmacist printer settings route matching pharmacist-printer-settings.html.
 *
 * @module routes/pharmacist-printer-settings/index
 */

import { PharmacistPrinterSettingsForm } from "@/features/pharmacist-portal/settings/components/PharmacistPrinterSettingsForm";
import { PharmacistSettingsLayout } from "@/features/pharmacist-portal/settings/components/PharmacistSettingsLayout";

export default function PharmacistPrinterSettingsPage() {
  return (
    <PharmacistSettingsLayout>
      <PharmacistPrinterSettingsForm />
    </PharmacistSettingsLayout>
  );
}
