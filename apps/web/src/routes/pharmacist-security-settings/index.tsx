/**
 * @file index.tsx
 * @description Pharmacist security settings route matching pharmacist-security-settings.html.
 *
 * @module routes/pharmacist-security-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { PharmacistSecuritySettingsForm } from "@/features/pharmacist-portal/settings/components/PharmacistSecuritySettingsForm";
import { PharmacistSettingsLayout } from "@/features/pharmacist-portal/settings/components/PharmacistSettingsLayout";

export const Route = createFileRoute("/pharmacist-security-settings/")({
  component: PharmacistSecuritySettingsPage,
});

function PharmacistSecuritySettingsPage() {
  return (
    <PharmacistSettingsLayout>
      <PharmacistSecuritySettingsForm />
    </PharmacistSettingsLayout>
  );
}
