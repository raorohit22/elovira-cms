/**
 * @file index.tsx
 * @description Pharmacist suppliers route matching pharmacist-suppliers.html.
 *
 * @module routes/pharmacist-suppliers/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { PharmacistSuppliers } from "@/features/pharmacist-portal/inventory/components/PharmacistSuppliers";

export const Route = createFileRoute("/pharmacist-suppliers/")({
  component: PharmacistSuppliersPage,
});

function PharmacistSuppliersPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title={
          <div className="flex items-center gap-2">
            <span>Suppliers</span>
            <span className="badge badge-soft-primary border border-primary/20 text-primary text-xs font-medium px-2 py-0.5 rounded-sm">
              Total Suppliers : 24
            </span>
          </div>
        }
      />
      <PharmacistSuppliers />
    </div>
  );
}
