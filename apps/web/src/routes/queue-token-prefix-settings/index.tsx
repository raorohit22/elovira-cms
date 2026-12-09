/**
 * @file index.tsx
 * @description Website Settings - Queue Token Prefix route orchestrator matching queue-token-prefix-settings.html.
 *
 * @module routes/queue-token-prefix-settings/index
 */

import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { QueueTokenPrefixView } from "@/features/settings/components/website/prefixes/QueueTokenPrefixView";

export default function QueueTokenPrefixSettingsPage() {
  return (
    <SettingsLayout title="Queue Token Settings">
      <QueueTokenPrefixView />
    </SettingsLayout>
  );
}
