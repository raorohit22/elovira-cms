/**
 * @fileoverview Financial Masters — Currencies management route (`/masters/financial/currencies`).
 * @module routes/masters/financial/currencies
 */

import { PageHeader } from "@/components/common/PageHeader";
import { CurrenciesTableView } from "@/features/settings/components/finance/currencies/CurrenciesTableView";

export default function CurrenciesMasterPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Currencies"
        breadcrumb={[
          { title: "Masters", path: "/masters" },
          { title: "Financial Masters" },
          { title: "Currencies" },
        ]}
      />
      <div className="rounded-lg border bg-card p-4 shadow-xs">
        <CurrenciesTableView />
      </div>
    </div>
  );
}
