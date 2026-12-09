/**
 * @file index.tsx
 * @description Receptionist Printer Settings route matching receptionist-printer-settings.html.
 *
 * @module routes/receptionist-printer-settings/index
 */

import { ReceptionistSettingsLayout } from "@/features/receptionist-portal/settings/components/ReceptionistSettingsLayout";
import { ReceptionistPrinterSettingsForm } from "@/features/receptionist-portal/settings/components/ReceptionistPrinterSettingsForm";

export default function ReceptionistPrinterSettingsPage() {
  return (
    <ReceptionistSettingsLayout>
      <ReceptionistPrinterSettingsForm />
    </ReceptionistSettingsLayout>
  );
}
