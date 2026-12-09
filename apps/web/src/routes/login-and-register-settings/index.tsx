/**
 * @file index.tsx
 * @description Website Settings - Login & Register route orchestrator matching login-and-register-settings.html.
 *
 * @module routes/login-and-register-settings/index
 */

import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { LoginRegisterSettingsView } from "@/features/settings/components/website/login-register/LoginRegisterSettingsView";

export default function LoginAndRegisterSettingsPage() {
  return (
    <SettingsLayout title="Login & Register">
      <LoginRegisterSettingsView />
    </SettingsLayout>
  );
}
