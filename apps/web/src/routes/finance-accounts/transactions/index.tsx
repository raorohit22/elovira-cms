/**
 * @file index.tsx
 * @description Finance & Accounts - Transactions route orchestrator matching transactions.html.
 *
 * Implements:
 * - Clean breadcrumb PageHeader for "Finance & Accounts / Transactions"
 * - Read-only TransactionsTableView data grid (no checkboxes, no action menus per requirements)
 *
 * @module routes/finance-accounts/transactions/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { TransactionsTableView } from "@/features/finance/transactions/components/TransactionsTableView";
import { INITIAL_TRANSACTIONS } from "@/features/finance/transactions/data/mock-transactions";
import type { TransactionItem } from "@/features/finance/transactions/types/transaction";

export const Route = createFileRoute("/finance-accounts/transactions/")({
  component: TransactionsPage,
});

function TransactionsPage() {
  const [transactions] = useState<TransactionItem[]>(INITIAL_TRANSACTIONS);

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
