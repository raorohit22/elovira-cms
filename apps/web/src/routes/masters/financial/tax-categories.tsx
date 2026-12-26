/**
 * @fileoverview Financial Masters — Tax Categories & Rules route (`/masters/financial/tax-categories`).
 * @module routes/masters/financial/tax-categories
 */

import { PageHeader } from "@/components/common/PageHeader";
import { TaxRatesTableView } from "@/features/settings/components/finance/tax-rates/TaxRatesTableView";

export default function TaxCategoriesMasterPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Tax Categories & Rules"
        breadcrumb={[
          { title: "Masters", path: "/masters" },
          { title: "Financial Masters" },
          { title: "Tax Categories & Rules" },
        ]}
      />
      <div className="rounded-lg border bg-card p-4 shadow-xs">
        <TaxRatesTableView />
      </div>
    </div>
  );
}
