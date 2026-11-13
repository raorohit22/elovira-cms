/**
 * @file index.tsx
 * @description Pharmacist notifications settings route matching pharmacist-notification-settings.html.
 *
 * @module routes/pharmacist-notification-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { PharmacistNotificationSettingsForm } from "@/features/pharmacist-portal/settings/components/PharmacistNotificationSettingsForm";
import { PharmacistSettingsLayout } from "@/features/pharmacist-portal/settings/components/PharmacistSettingsLayout";

export const Route = createFileRoute("/pharmacist-notification-settings/")({
  component: PharmacistNotificationSettingsPage,
});

function PharmacistNotificationSettingsPage() {
  return (
    <PharmacistSettingsLayout>
      <PharmacistNotificationSettingsForm />
    </PharmacistSettingsLayout>
  );
}
