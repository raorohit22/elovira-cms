/**
 * @file index.tsx
 * @description Finance & Accounts - Payment Methods route orchestrator matching payment-methods-settings.html.
 *
 * Implements:
 * - Shared SettingsLayout wrapper with SettingsSidebar navigation
 * - PaymentMethodsTableView with enterprise TanStack DataTable, add/edit modal, and delete confirmation
 * - Standardized enterprise tokens: rounded-xs cards, rounded-sm buttons, shadow-xs
 *
 * @module routes/payment-methods-settings/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayout } from "@/features/settings/components/layout/SettingsLayout";
import { PaymentMethodsTableView } from "@/features/settings/components/finance/payment-methods/PaymentMethodsTableView";

export const Route = createFileRoute("/payment-methods-settings/")({
  component: PaymentMethodsSettingsPage,
});

function PaymentMethodsSettingsPage() {
  return (
    <SettingsLayout title="Payment Methods">
      <PaymentMethodsTableView />
    </SettingsLayout>
  );
}
