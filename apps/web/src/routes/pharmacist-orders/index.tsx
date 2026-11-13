/**
 * @file index.tsx
 * @description Pharmacist order history route matching order-history.html.
 *
 * @module routes/pharmacist-orders/index
 */

import { createFileRoute, Link } from "@tanstack/react-router";
import { Pill, ShoppingCart } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PharmacistOrdersList } from "@/features/pharmacist-portal/orders/components/PharmacistOrdersList";

export const Route = createFileRoute("/pharmacist-orders/")({
  component: PharmacistOrdersPage,
});

function PharmacistOrdersPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title={
          <div className="flex items-center gap-2">
            <span>Order History</span>
            <span className="badge badge-soft-primary border border-primary/20 text-primary text-xs font-medium px-2 py-0.5 rounded-sm">
              Total Orders : 486
            </span>
          </div>
        }
        actions={
          <div className="flex items-center gap-2">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-auto px-2.5 py-1.5 text-xs font-semibold rounded-sm shadow-xs border-slate-200 dark:border-slate-800"
            >
              <Link to="/pharmacist-purchase-orders">
                <ShoppingCart className="w-3.5 h-3.5 mr-1" />
                Purchase Orders
              </Link>
            </Button>
            <Button
              asChild
              size="sm"
              className="h-auto px-2.5 py-1.5 text-xs font-semibold rounded-sm bg-primary text-white hover:bg-primary/90"
            >
              <Link to="/pharmacist-medicines">
                <Pill className="w-3.5 h-3.5 mr-1" />
                Dispense Medicine
              </Link>
            </Button>
          </div>
        }
      />
      <PharmacistOrdersList />
    </div>
  );
}
