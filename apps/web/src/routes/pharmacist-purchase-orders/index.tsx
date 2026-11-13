/**
 * @file index.tsx
 * @description Pharmacist purchase orders route matching pharmacist-purchase-orders.html.
 *
 * @module routes/pharmacist-purchase-orders/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { PharmacistPurchaseOrders } from "@/features/pharmacist-portal/inventory/components/PharmacistPurchaseOrders";

export const Route = createFileRoute("/pharmacist-purchase-orders/")({
  component: PharmacistPurchaseOrdersPage,
});

function PharmacistPurchaseOrdersPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title={
          <div className="flex items-center gap-2">
            <span>Purchase Orders</span>
            <span className="badge badge-soft-primary border border-primary/20 text-primary text-xs font-medium px-2 py-0.5 rounded-sm">
              Total Orders : 312
            </span>
          </div>
        }
      />
      <PharmacistPurchaseOrders />
    </div>
  );
}
