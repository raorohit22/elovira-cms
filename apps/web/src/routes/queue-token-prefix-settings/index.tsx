/**
 * @file index.tsx
 * @description Website Settings - Queue Token Prefix route orchestrator matching queue-token-prefix-settings.html.
 *
 * @module routes/queue-token-prefix-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { QueueTokenPrefixView } from "@/features/settings/components/website/prefixes/QueueTokenPrefixView";

export const Route = createFileRoute("/queue-token-prefix-settings/")({
  component: QueueTokenPrefixSettingsPage,
});

function QueueTokenPrefixSettingsPage() {
  return (
    <SettingsLayout title="Queue Token Settings">
      <QueueTokenPrefixView />
    </SettingsLayout>
  );
}
