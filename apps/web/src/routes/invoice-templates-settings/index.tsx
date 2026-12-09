/**
 * @file index.tsx
 * @description App Settings - Invoice Templates route orchestrator matching invoice-templates-settings.html.
 *
 * @module routes/invoice-templates-settings/index
 */

import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { InvoiceTemplatesView } from "@/features/settings/components/app/invoice-templates/InvoiceTemplatesView";

export default function InvoiceTemplatesSettingsPage() {
  return (
    <SettingsLayout title="Invoice Templates">
      <InvoiceTemplatesView />
    </SettingsLayout>
  );
}
