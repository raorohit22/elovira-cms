/**
 * @file index.tsx
 * @description Pharmacist password settings route matching pharmacist-password-settings.html.
 *
 * @module routes/pharmacist-password-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { PharmacistPasswordSettingsForm } from "@/features/pharmacist-portal/settings/components/PharmacistPasswordSettingsForm";
import { PharmacistSettingsLayout } from "@/features/pharmacist-portal/settings/components/PharmacistSettingsLayout";

export const Route = createFileRoute("/pharmacist-password-settings/")({
  component: PharmacistPasswordSettingsPage,
});

function PharmacistPasswordSettingsPage() {
  return (
    <PharmacistSettingsLayout>
      <PharmacistPasswordSettingsForm />
    </PharmacistSettingsLayout>
  );
}
