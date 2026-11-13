/**
 * @file index.tsx
 * @description Finance & Accounts - Tax Rates route orchestrator matching tax-rates-settings.html.
 *
 * Implements:
 * - Shared SettingsLayout wrapper with SettingsSidebar navigation
 * - TaxRatesTableView with enterprise TanStack DataTable, add/edit modal, and delete confirmation
 * - Standardized enterprise tokens: rounded-xs cards, rounded-sm buttons, shadow-xs
 *
 * @module routes/tax-rates-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { TaxRatesTableView } from "@/features/settings/components/finance/tax-rates/TaxRatesTableView";

export const Route = createFileRoute("/tax-rates-settings/")({
  component: TaxRatesSettingsPage,
});

function TaxRatesSettingsPage() {
  return (
    <SettingsLayout title="Tax Rates">
      <TaxRatesTableView />
    </SettingsLayout>
  );
}
