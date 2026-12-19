import { SettingsLayout } from '@/features/settings/components/layout/SettingsLayout';
import { DocumentEngineSettingsView } from '@/features/documents/components/DocumentEngineSettingsView';

export default function ExportSettingsPage() {
  return (
    <SettingsLayout title="Excel & CSV Settings">
      <DocumentEngineSettingsView mode="export" />
    </SettingsLayout>
  );
}
