/**
 * @fileoverview Settings -> Appearance & Personalization Route View
 * @module routes/appearance-settings/index
 */

import { SettingsLayout } from '@/features/settings/components/layout/SettingsLayout';
import { AppearanceSettingsView } from '@/features/settings/components/account/appearance/AppearanceSettingsView';

export default function AppearanceSettingsPage() {
  return (
    <SettingsLayout title="Appearance & Personalization">
      <AppearanceSettingsView />
    </SettingsLayout>
  );
}
