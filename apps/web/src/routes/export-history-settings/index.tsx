import { SettingsLayout } from '@/features/settings/components/layout/SettingsLayout';
import { ExportHistoryView } from '@/features/documents/components/ExportHistoryView';

export default function ExportHistorySettingsPage() {
  return (
    <SettingsLayout title="Export History">
      <ExportHistoryView />
    </SettingsLayout>
  );
}
