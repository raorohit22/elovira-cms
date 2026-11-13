/**
 * @file index.tsx
 * @description Receptionist Printer Settings route matching receptionist-printer-settings.html.
 *
 * @module routes/receptionist-printer-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { ReceptionistSettingsLayout } from "@/features/receptionist-portal/settings/components/ReceptionistSettingsLayout";
import { ReceptionistPrinterSettingsForm } from "@/features/receptionist-portal/settings/components/ReceptionistPrinterSettingsForm";

export const Route = createFileRoute("/receptionist-printer-settings/")({
  component: ReceptionistPrinterSettingsPage,
});

function ReceptionistPrinterSettingsPage() {
  return (
    <ReceptionistSettingsLayout>
      <ReceptionistPrinterSettingsForm />
    </ReceptionistSettingsLayout>
  );
}
