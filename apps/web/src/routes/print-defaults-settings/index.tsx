import { SettingsLayout } from '@/features/settings/components/layout/SettingsLayout';
import { DocumentEngineSettingsView } from '@/features/documents/components/DocumentEngineSettingsView';

export default function PrintDefaultsSettingsPage() {
  return (
    <SettingsLayout title="Print Defaults">
      <DocumentEngineSettingsView mode="print" />
    </SettingsLayout>
  );
}
