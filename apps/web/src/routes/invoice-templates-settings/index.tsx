/**
 * @file index.tsx
 * @description App Settings - Invoice Templates route orchestrator matching invoice-templates-settings.html.
 *
 * @module routes/invoice-templates-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { InvoiceTemplatesView } from "@/features/settings/components/app/invoice-templates/InvoiceTemplatesView";

export const Route = createFileRoute("/invoice-templates-settings/")({
  component: InvoiceTemplatesSettingsPage,
});

function InvoiceTemplatesSettingsPage() {
  return (
    <SettingsLayout title="Invoice Templates">
      <InvoiceTemplatesView />
    </SettingsLayout>
  );
}
