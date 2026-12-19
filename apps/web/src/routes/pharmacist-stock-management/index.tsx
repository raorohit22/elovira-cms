/**
 * @file index.tsx
 * @description Pharmacist stock management route matching pharmacist-stock-management.html.
 *
 * @module routes/pharmacist-stock-management/index
 */

import { PageHeader } from "@/components/common/PageHeader";
import { PharmacistStockManagement } from "@/features/pharmacist-portal/inventory/components/PharmacistStockManagement";
import { QuickDatasetExportMenu } from "@/features/documents/components/QuickDatasetExportMenu";
import { usePharmacyInventory } from "@/lib/hooks/use-pharmacy";

export default function PharmacistStockManagementPage() {
  const { data: inventory = [] } = usePharmacyInventory();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock Management"
        actions={
          <QuickDatasetExportMenu
            documentType="pharmacy_inventory_report"
            title="Pharmacy Stock Inventory"
            filenamePrefix="pharmacy-stock"
            columns={[
              { key: "sku", header: "SKU", type: "text", width: 14 },
              { key: "name", header: "Medication", type: "text", width: 28 },
              { key: "batchNumber", header: "Batch #", type: "text", width: 16 },
              { key: "expiryDate", header: "Expiry Date", type: "date", width: 14 },
              { key: "stock", header: "Quantity", type: "number", width: 12, aggregate: "sum" },
              { key: "reorderLevel", header: "Reorder Level", type: "number", width: 14 },
              { key: "status", header: "Status", type: "text", width: 14 },
            ]}
            rows={inventory as unknown as Array<Record<string, unknown>>}
          />
        }
      />
      <PharmacistStockManagement />
    </div>
  );
}
