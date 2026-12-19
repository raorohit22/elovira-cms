import { SettingsLayout } from '@/features/settings/components/layout/SettingsLayout';
import { DocumentBrandingView } from '@/features/documents/components/DocumentBrandingView';

export default function DocumentBrandingSettingsPage() {
  return (
    <SettingsLayout title="Document Branding">
      <DocumentBrandingView />
    </SettingsLayout>
  );
}
