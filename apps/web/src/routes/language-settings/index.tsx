/**
 * @file index.tsx
 * @description Website Settings - Language route orchestrator matching language-settings.html.
 *
 * @module routes/language-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { LanguagesTableView } from "@/features/settings/components/website/language/LanguagesTableView";

export const Route = createFileRoute("/language-settings/")({
  component: LanguageSettingsPage,
});

function LanguageSettingsPage() {
  return (
    <SettingsLayout title="Language">
      <LanguagesTableView />
    </SettingsLayout>
  );
}
