/**
 * @file index.tsx
 * @description Pharmacist notifications settings route matching pharmacist-notification-settings.html.
 *
 * @module routes/pharmacist-notification-settings/index
 */

import { PharmacistNotificationSettingsForm } from "@/features/pharmacist-portal/settings/components/PharmacistNotificationSettingsForm";
import { PharmacistSettingsLayout } from "@/features/pharmacist-portal/settings/components/PharmacistSettingsLayout";

export default function PharmacistNotificationSettingsPage() {
  return (
    <PharmacistSettingsLayout>
      <PharmacistNotificationSettingsForm />
    </PharmacistSettingsLayout>
  );
}
