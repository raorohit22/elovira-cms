/**
 * @file index.tsx
 * @description Other Settings - Sitemap route orchestrator matching sitemap-settings.html.
 *
 * Implements:
 * - Shared SettingsLayout wrapper with SettingsSidebar navigation
 * - SitemapSettingsView with XML sitemaps table, generation modal, and deletion confirmation
 * - Standardized enterprise tokens: rounded-xs cards, rounded-sm buttons, shadow-xs
 *
 * @module routes/sitemap-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { SitemapSettingsView } from "@/features/settings/components/sitemap/SitemapSettingsView";

export const Route = createFileRoute("/sitemap-settings/")({
  component: SitemapSettingsPage,
});

function SitemapSettingsPage() {
  return (
    <SettingsLayout title="Sitemap">
      <SitemapSettingsView />
    </SettingsLayout>
  );
}
