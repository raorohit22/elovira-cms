/**
 * @fileoverview Section F: Pharmacy & Inventory Operations Panel
 * @module features/dashboard-command/components/PharmacistPanelWidget
 */

import { Card, CardContent, CardHeader, CardTitle } from '@elovira/ui';
import { Link } from 'react-router';
import { ExpiryAlertsWidget } from '@/features/pharmacist-dashboard/components/ExpiryAlertsWidget';
import { LowStockMedicinesTable } from '@/features/pharmacist-dashboard/components/LowStockMedicinesTable';
import { PharmacistStatCards } from '@/features/pharmacist-dashboard/components/PharmacistStatCards';
import { PharmacySalesTrendChart } from '@/features/pharmacist-dashboard/components/PharmacySalesTrendChart';
import { RecentPrescriptionsTable } from '@/features/pharmacist-dashboard/components/RecentPrescriptionsTable';
import { StockByCategoryDonut } from '@/features/pharmacist-dashboard/components/StockByCategoryDonut';
import { SuppliersOverviewWidget } from '@/features/pharmacist-dashboard/components/SuppliersOverviewWidget';
import { TopSellingMedicinesWidget } from '@/features/pharmacist-dashboard/components/TopSellingMedicinesWidget';

export function PharmacistPanelWidget({ compact = false }: { compact?: boolean }) {
  return (
    <Card className="rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
      <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
        <CardTitle className="text-sm font-bold">Pharmacy & Inventory Operations</CardTitle>
        <div className="flex items-center gap-2 text-xs">
          <Link to="/pharmacy/medicines" className="font-semibold text-primary hover:underline">
            Medicines Catalog
          </Link>
          <span className="text-slate-300">|</span>
          <Link to="/pharmacy/inventory/stock-management" className="font-semibold text-primary hover:underline">
            Manage Stock
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-5 pt-4">
        <PharmacistStatCards />
        {!compact && (
          <>
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <PharmacySalesTrendChart />
              </div>
              <div className="lg:col-span-5">
                <StockByCategoryDonut />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <RecentPrescriptionsTable />
              </div>
              <div className="lg:col-span-4">
                <ExpiryAlertsWidget />
              </div>
            </div>
            <LowStockMedicinesTable />
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <TopSellingMedicinesWidget />
              <SuppliersOverviewWidget />
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
