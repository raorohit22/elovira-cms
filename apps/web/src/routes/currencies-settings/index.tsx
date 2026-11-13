/**
 * @file index.tsx
 * @description Finance & Accounts - Currencies route orchestrator matching currencies-settings.html.
 *
 * Implements:
 * - Shared SettingsLayout wrapper with SettingsSidebar navigation
 * - CurrenciesTableView with enterprise TanStack DataTable, add/edit modal, and delete confirmation
 * - Standardized enterprise tokens: rounded-xs cards, rounded-sm buttons, shadow-xs
 *
 * @module routes/currencies-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { CurrenciesTableView } from "@/features/settings/components/finance/currencies/CurrenciesTableView";

export const Route = createFileRoute("/currencies-settings/")({
  component: CurrenciesSettingsPage,
});

function CurrenciesSettingsPage() {
  return (
    <SettingsLayout title="Currencies">
      <CurrenciesTableView />
    </SettingsLayout>
  );
}
