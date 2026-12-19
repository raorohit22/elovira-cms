import { SettingsLayout } from '@/features/settings/components/layout/SettingsLayout';
import { DocumentTemplatesView } from '@/features/documents/components/DocumentTemplatesView';

export default function DocumentTemplatesSettingsPage() {
  return (
    <SettingsLayout title="Document Templates">
      <DocumentTemplatesView />
    </SettingsLayout>
  );
}
