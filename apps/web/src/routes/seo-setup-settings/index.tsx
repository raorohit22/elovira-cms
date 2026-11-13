/**
 * @file index.tsx
 * @description Website Settings - SEO Setup route orchestrator matching seo-setup-settings.html.
 *
 * @module routes/seo-setup-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { SeoSetupSettingsView } from "@/features/settings/components/website/seo/SeoSetupSettingsView";

export const Route = createFileRoute("/seo-setup-settings/")({
  component: SeoSetupSettingsPage,
});

function SeoSetupSettingsPage() {
  return (
    <SettingsLayout title="SEO Setup">
      <SeoSetupSettingsView />
    </SettingsLayout>
  );
}
