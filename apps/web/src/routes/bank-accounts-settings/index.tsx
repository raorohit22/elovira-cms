/**
 * @file index.tsx
 * @description Finance & Accounts - Bank Accounts route orchestrator matching bank-accounts-settings.html.
 *
 * Implements:
 * - Shared SettingsLayout wrapper with SettingsSidebar navigation
 * - BankAccountsTableView with enterprise TanStack DataTable, add/edit modal, and delete confirmation
 * - Standardized enterprise tokens: rounded-xs cards, rounded-sm buttons, shadow-xs
 *
 * @module routes/bank-accounts-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { BankAccountsTableView } from "@/features/settings/components/finance/bank-accounts/BankAccountsTableView";

export const Route = createFileRoute("/bank-accounts-settings/")({
  component: BankAccountsSettingsPage,
});

function BankAccountsSettingsPage() {
  return (
    <SettingsLayout title="Bank Accounts">
      <BankAccountsTableView />
    </SettingsLayout>
  );
}
