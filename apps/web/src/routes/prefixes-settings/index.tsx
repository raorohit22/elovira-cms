/**
 * @file index.tsx
 * @description Website Settings - Prefixes route orchestrator matching prefixes-settings.html.
 *
 * @module routes/prefixes-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { PrefixesSettingsView } from "@/features/settings/components/website/prefixes/PrefixesSettingsView";

export const Route = createFileRoute("/prefixes-settings/")({
  component: PrefixesSettingsPage,
});

function PrefixesSettingsPage() {
  return (
    <SettingsLayout title="Prefixes">
      <PrefixesSettingsView />
    </SettingsLayout>
  );
}
