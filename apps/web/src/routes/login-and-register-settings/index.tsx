/**
 * @file index.tsx
 * @description Website Settings - Login & Register route orchestrator matching login-and-register-settings.html.
 *
 * @module routes/login-and-register-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { LoginRegisterSettingsView } from "@/features/settings/components/website/login-register/LoginRegisterSettingsView";

export const Route = createFileRoute("/login-and-register-settings/")({
  component: LoginAndRegisterSettingsPage,
});

function LoginAndRegisterSettingsPage() {
  return (
    <SettingsLayout title="Login & Register">
      <LoginRegisterSettingsView />
    </SettingsLayout>
  );
}
