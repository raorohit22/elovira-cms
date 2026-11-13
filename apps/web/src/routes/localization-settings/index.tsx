/**
 * @file index.tsx
 * @description Website Settings - Localization route orchestrator matching localization-settings.html.
 *
 * @module routes/localization-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { LocalizationSettingsView } from "@/features/settings/components/website/localization/LocalizationSettingsView";

export const Route = createFileRoute("/localization-settings/")({
  component: LocalizationSettingsPage,
});

function LocalizationSettingsPage() {
  return (
    <SettingsLayout title="Localization">
      <LocalizationSettingsView />
    </SettingsLayout>
  );
}
