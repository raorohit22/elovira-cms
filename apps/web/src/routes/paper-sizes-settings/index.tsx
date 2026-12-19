import { SettingsLayout } from '@/features/settings/components/layout/SettingsLayout';
import { PaperSizesView } from '@/features/documents/components/PaperSizesView';

export default function PaperSizesSettingsPage() {
  return (
    <SettingsLayout title="Paper Sizes">
      <PaperSizesView />
    </SettingsLayout>
  );
}
