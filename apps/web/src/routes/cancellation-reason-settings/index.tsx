/**
 * @file index.tsx
 * @description Clinic Settings - Cancellation Reason route orchestrator matching cancellation-reason-settings.html.
 *
 * @module routes/cancellation-reason-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { CancellationReasonsTableView } from "@/features/settings/components/clinic/cancellation-reason/CancellationReasonsTableView";

export const Route = createFileRoute("/cancellation-reason-settings/")({
  component: CancellationReasonSettingsPage,
});

function CancellationReasonSettingsPage() {
  return (
    <SettingsLayout title="Cancellation Reason">
      <CancellationReasonsTableView />
    </SettingsLayout>
  );
}
