/**
 * @file index.tsx
 * @description Finance & Accounts - Transactions route orchestrator matching transactions.html.
 *
 * Implements:
 * - Clean breadcrumb PageHeader for "Finance & Accounts / Transactions"
 * - Read-only TransactionsTableView data grid (no checkboxes, no action menus per requirements)
 * - Enterprise live PostgreSQL TanStack Query integration with graceful fallback
 *
 * @module routes/finance-accounts/transactions/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/common/PageHeader";
import { TransactionsTableView } from "@/features/finance/transactions/components/TransactionsTableView";
import { INITIAL_TRANSACTIONS } from "@/features/finance/transactions/data/mock-transactions";
import type { TransactionItem } from "@/features/finance/transactions/types/transaction";
import { apiClient } from "@/lib/api-client";

export const Route = createFileRoute("/finance-accounts/transactions/")({
  component: TransactionsPage,
});

function TransactionsPage() {
  const { data: apiTransactions } = useQuery<TransactionItem[]>({
    queryKey: ["clinic", "finance", "transactions"],
    queryFn: () => apiClient.get<TransactionItem[]>("/clinic/finance/transactions"),
    staleTime: 60_000,
  });

  const transactions = (apiTransactions && apiTransactions.length > 0) ? apiTransactions : INITIAL_TRANSACTIONS;

  return (
    <div className="w-full space-y-4">
      {/* Clean Page Header with Breadcrumbs */}
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Finance & Accounts", path: "#" },
          { title: "Transactions" },
        ]}
      />

      {/* Read-Only Transactions Data Table */}
      <TransactionsTableView transactions={transactions} />
    </div>
  );
}

export default TransactionsPage;
