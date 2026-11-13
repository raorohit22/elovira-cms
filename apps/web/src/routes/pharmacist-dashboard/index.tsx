/**
 * @file index.tsx
 * @description Enterprise Pharmacist Dashboard route orchestrator matching pharmacist-dashboard.html.
 *
 * Implements:
 * - PageHeader with "New Purchase Order" and "Manage Stock" action buttons.
 * - Row 1: 4 Stat KPI Cards (Total Medicines, Pending Orders, Low Stock Items, Expiring Soon).
 * - Row 2: 7/12 Medicine Sales Trend combo chart + 5/12 Stock by Category Donut chart.
 * - Row 3: 8/12 Recent Prescriptions table with Dispense triggers + 4/12 Expiry Alerts widget.
 * - Row 4: Full-width Low Stock Medicines Table with instant reorder triggers.
 * - Row 5: 6/12 Top Selling Medicines leaderboard + 6/12 Pharmaceutical Suppliers Overview.
 *
 * @module routes/pharmacist-dashboard/index
 */

import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, Package } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PharmacistStatCards } from "@/features/pharmacist-dashboard/components/PharmacistStatCards";
import { PharmacySalesTrendChart } from "@/features/pharmacist-dashboard/components/PharmacySalesTrendChart";
import { StockByCategoryDonut } from "@/features/pharmacist-dashboard/components/StockByCategoryDonut";
import { RecentPrescriptionsTable } from "@/features/pharmacist-dashboard/components/RecentPrescriptionsTable";
import { ExpiryAlertsWidget } from "@/features/pharmacist-dashboard/components/ExpiryAlertsWidget";
import { LowStockMedicinesTable } from "@/features/pharmacist-dashboard/components/LowStockMedicinesTable";
import { TopSellingMedicinesWidget } from "@/features/pharmacist-dashboard/components/TopSellingMedicinesWidget";
import { SuppliersOverviewWidget } from "@/features/pharmacist-dashboard/components/SuppliersOverviewWidget";

export const Route = createFileRoute("/pharmacist-dashboard/")({
  component: PharmacistDashboardPage,
});

function PharmacistDashboardPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Pharmacist Dashboard"
        actions={
          <div className="flex items-center gap-2">
            <Button
              asChild
              className="h-auto px-2.5 py-1.5 text-xs font-semibold rounded-sm text-white bg-primary hover:bg-primary/95 shadow-xs"
            >
              <Link to="/pharmacist-purchase-orders">
                <Plus className="h-3.5 w-3.5 mr-1" />
                New Purchase Order
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              className="h-auto px-2.5 py-1.5 text-xs font-semibold rounded-sm shadow-xs border-slate-200 dark:border-slate-800"
            >
              <Link to="/pharmacist-stock-management">
                <Package className="h-3.5 w-3.5 mr-1" />
                Manage Stock
              </Link>
            </Button>
          </div>
        }
      />

      {/* Row 1: Top 4 KPI Cards */}
      <PharmacistStatCards />

      {/* Row 2: 7/12 Sales Trend & 5/12 Stock Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <PharmacySalesTrendChart />
        </div>
        <div className="lg:col-span-5">
          <StockByCategoryDonut />
        </div>
      </div>

      {/* Row 3: 8/12 Recent Prescriptions & 4/12 Expiry Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <RecentPrescriptionsTable />
        </div>
        <div className="lg:col-span-4">
          <ExpiryAlertsWidget />
        </div>
      </div>

      {/* Row 4: Low Stock Medicines Table */}
      <LowStockMedicinesTable />

      {/* Row 5: 6/12 Top Selling Medicines & 6/12 Suppliers Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TopSellingMedicinesWidget />
        <SuppliersOverviewWidget />
      </div>
    </div>
  );
}
