/**
 * @file index.tsx
 * @description Pharmacist medicines route matching pharmacist-medicines.html.
 *
 * @module routes/pharmacist-medicines/index
 */

import { PageHeader } from "@/components/common/PageHeader";
import { PharmacistMedicinesList } from "@/features/pharmacist-portal/medicines/components/PharmacistMedicinesList";
import { QuickDatasetExportMenu } from "@/features/documents/components/QuickDatasetExportMenu";
import { usePharmacyInventory } from "@/lib/hooks/use-pharmacy";

export default function PharmacistMedicinesPage() {
  const { data: inventory = [] } = usePharmacyInventory();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Medicines"
        actions={
          <QuickDatasetExportMenu
            documentType="pharmacy_inventory_report"
            title="Pharmacy Medicines Catalog"
            filenamePrefix="pharmacy-medicines"
            columns={[
              { key: "name", header: "Medicine Name", type: "text", width: 28 },
              { key: "category", header: "Category", type: "text", width: 16 },
              { key: "manufacturer", header: "Manufacturer", type: "text", width: 22 },
              { key: "stock", header: "In Stock", type: "number", width: 12, aggregate: "sum" },
              { key: "unitPrice", header: "Unit Price", type: "currency", width: 14 },
              { key: "status", header: "Status", type: "text", width: 14 },
            ]}
            rows={inventory as unknown as Array<Record<string, unknown>>}
          />
        }
      />
      <PharmacistMedicinesList />
    </div>
  );
}
