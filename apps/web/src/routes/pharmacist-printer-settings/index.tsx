/**
 * @file index.tsx
 * @description Pharmacist printer settings route matching pharmacist-printer-settings.html.
 *
 * @module routes/pharmacist-printer-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { PharmacistPrinterSettingsForm } from "@/features/pharmacist-portal/settings/components/PharmacistPrinterSettingsForm";
import { PharmacistSettingsLayout } from "@/features/pharmacist-portal/settings/components/PharmacistSettingsLayout";

export const Route = createFileRoute("/pharmacist-printer-settings/")({
  component: PharmacistPrinterSettingsPage,
});

function PharmacistPrinterSettingsPage() {
  return (
    <PharmacistSettingsLayout>
      <PharmacistPrinterSettingsForm />
    </PharmacistSettingsLayout>
  );
}
