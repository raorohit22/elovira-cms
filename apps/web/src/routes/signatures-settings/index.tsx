/**
 * @file index.tsx
 * @description App Settings - Signatures route orchestrator matching signatures-settings.html.
 *
 * @module routes/signatures-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { SignaturesTableView } from "@/features/settings/components/app/signatures/SignaturesTableView";

export const Route = createFileRoute("/signatures-settings/")({
  component: SignaturesSettingsPage,
});

function SignaturesSettingsPage() {
  return (
    <SettingsLayout title="Signatures">
      <SignaturesTableView />
    </SettingsLayout>
  );
}
