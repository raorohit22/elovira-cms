import { SettingsLayout } from '@/features/settings/components/layout/SettingsLayout';
import { DocumentEngineSettingsView } from '@/features/documents/components/DocumentEngineSettingsView';

export default function PdfSettingsPage() {
  return (
    <SettingsLayout title="PDF Settings">
      <DocumentEngineSettingsView mode="pdf" />
    </SettingsLayout>
  );
}
