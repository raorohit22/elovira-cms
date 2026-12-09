/**
 * @file index.tsx
 * @description Website Settings - Prefixes route orchestrator matching prefixes-settings.html.
 *
 * @module routes/prefixes-settings/index
 */

import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { PrefixesSettingsView } from "@/features/settings/components/website/prefixes/PrefixesSettingsView";

export default function PrefixesSettingsPage() {
  return (
    <SettingsLayout title="Prefixes">
      <PrefixesSettingsView />
    </SettingsLayout>
  );
}
