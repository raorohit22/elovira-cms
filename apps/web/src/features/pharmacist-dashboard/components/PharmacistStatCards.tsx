/**
 * @file PharmacistStatCards.tsx
 * @description Live Pharmacy KPI tiles driven by /clinic/dashboard/pharmacist telemetry.
 * @module features/pharmacist-dashboard/components/PharmacistStatCards
 */

import React from "react";
import { Pill, ShoppingCart, AlertTriangle, CalendarClock } from "lucide-react";
import { usePharmacistTelemetry } from "@/lib/hooks/use-dashboard-stats";

export const PharmacistStatCards: React.FC = () => {
  const { data: telemetry, isLoading } = usePharmacistTelemetry();
  const kpis = telemetry?.kpis;
  const fmt = (v: number | undefined) => (isLoading && v === undefined ? "—" : (v ?? 0).toLocaleString());

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Total Medicines</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{fmt(kpis?.totalMedicines)}</h2>
          </div>
          <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center"><Pill className="w-6 h-6" /></div>
        </div>
        <p className="text-xs text-slate-500">Active Formularies</p>
      </div>

      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Pending Prescriptions</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{fmt(kpis?.pendingPrescriptions)}</h2>
          </div>
          <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center"><ShoppingCart className="w-6 h-6" /></div>
        </div>
        <p className="text-xs text-slate-500">Awaiting Dispense</p>
      </div>

      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Low Stock Alerts</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{fmt(kpis?.lowStockCount)}</h2>
          </div>
          <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center"><AlertTriangle className="w-6 h-6" /></div>
        </div>
        <p className="text-xs text-slate-500">Below Reorder Point</p>
      </div>

      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Expiring Batches</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{fmt(kpis?.expiringSoonCount)}</h2>
          </div>
          <div className="w-12 h-12 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center"><CalendarClock className="w-6 h-6" /></div>
        </div>
        <p className="text-xs text-slate-500">Within 90 Days</p>
      </div>
    </div>
  );
};
