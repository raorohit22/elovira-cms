/**
 * @file index.tsx
 * @description App Settings - Invoice Settings route orchestrator matching invoice-settings.html.
 *
 * @module routes/invoice-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { InvoiceSettingsView } from "@/features/settings/components/app/invoice-settings/InvoiceSettingsView";

export const Route = createFileRoute("/invoice-settings/")({
  component: InvoiceSettingsPage,
});

function InvoiceSettingsPage() {
  return (
    <SettingsLayout title="Invoice Settings">
      <InvoiceSettingsView />
    </SettingsLayout>
  );
}
