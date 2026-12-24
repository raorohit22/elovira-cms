/**
 * @file index.tsx
 * @description Pharmacist notifications settings route matching pharmacist-notification-settings.html.
 *
 * @module routes/pharmacist-notification-settings/index
 */

import { AccountNotificationsView } from "@/features/settings/components/account/notifications/AccountNotificationsView";
import { PharmacistSettingsLayout } from "@/features/pharmacist-portal/settings/components/PharmacistSettingsLayout";

export default function PharmacistNotificationSettingsPage() {
  return (
    <PharmacistSettingsLayout>
      <AccountNotificationsView />
    </PharmacistSettingsLayout>
  );
}
