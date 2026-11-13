/**
 * @file index.tsx
 * @description Pharmacist profile settings route matching pharmacist-profile-settings.html.
 *
 * @module routes/pharmacist-profile-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { PharmacistProfileSettingsForm } from "@/features/pharmacist-portal/settings/components/PharmacistProfileSettingsForm";
import { PharmacistSettingsLayout } from "@/features/pharmacist-portal/settings/components/PharmacistSettingsLayout";

export const Route = createFileRoute("/pharmacist-profile-settings/")({
  component: PharmacistProfileSettingsPage,
});

function PharmacistProfileSettingsPage() {
  return (
    <PharmacistSettingsLayout>
      <PharmacistProfileSettingsForm />
    </PharmacistSettingsLayout>
  );
}
