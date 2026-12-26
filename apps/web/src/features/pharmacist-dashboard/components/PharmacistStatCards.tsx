/**
 * @file PharmacistStatCards.tsx
 * @description Live Pharmacy KPI tiles driven by /clinic/dashboard/pharmacist telemetry.
 * @module features/pharmacist-dashboard/components/PharmacistStatCards
 */

import React from "react";
import { AnimatedIcon } from "@elovira/ui/icons";
import { usePharmacistTelemetry } from "@/lib/hooks/use-dashboard-stats";

export const PharmacistStatCards: React.FC = () => {
  const { data: telemetry, isLoading } = usePharmacistTelemetry();
  const kpis = telemetry?.kpis;
  const fmt = (v: number | undefined) => (isLoading && v === undefined ? "—" : (v ?? 0).toLocaleString());

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <div data-icon-trigger="true" className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Total Medicines</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{fmt(kpis?.totalMedicines)}</h2>
          </div>
          <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center"><AnimatedIcon name="pharmacy" size={26} /></div>
        </div>
        <p className="text-xs text-slate-500">Active Formularies</p>
      </div>

      <div data-icon-trigger="true" className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Pending Prescriptions</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{fmt(kpis?.pendingPrescriptions)}</h2>
          </div>
          <div className="w-12 h-12 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-center justify-center"><AnimatedIcon name="prescriptions" size={26} /></div>
        </div>
        <p className="text-xs text-slate-500">Awaiting Dispense</p>
      </div>

      <div data-icon-trigger="true" className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Low Stock Alerts</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{fmt(kpis?.lowStockCount)}</h2>
          </div>
          <div className="w-12 h-12 rounded-full bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex items-center justify-center"><AnimatedIcon name="critical_alerts" size={26} /></div>
        </div>
        <p className="text-xs text-slate-500">Below Reorder Point</p>
      </div>

      <div data-icon-trigger="true" className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Expiring Batches</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{fmt(kpis?.expiringSoonCount)}</h2>
          </div>
          <div className="w-12 h-12 rounded-full bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 flex items-center justify-center"><AnimatedIcon name="expiry_alerts" size={26} /></div>
        </div>
        <p className="text-xs text-slate-500">Within 90 Days</p>
      </div>
    </div>
  );
};
