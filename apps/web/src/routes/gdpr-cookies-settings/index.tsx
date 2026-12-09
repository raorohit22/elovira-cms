/**
 * @file index.tsx
 * @description System Settings - GDPR Cookies route orchestrator matching gdpr-cookies-settings.html.
 *
 * @module routes/gdpr-cookies-settings/index
 */

import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { GdprCookiesView } from "@/features/settings/components/system/gdpr-cookies/GdprCookiesView";

export default function GdprCookiesSettingsPage() {
  return (
    <SettingsLayout title="GDPR Cookies">
      <GdprCookiesView />
    </SettingsLayout>
  );
}
