/**
 * @file IncomeByTreatmentWidget.tsx
 * @description Service-line revenue breakdown backed by /clinic/dashboard/admin telemetry.
 * @module components/dashboard/IncomeByTreatmentWidget
 */

import React from "react";
import { Loader2 } from "lucide-react";
import { useAdminDashboardTelemetry } from "@/lib/hooks/use-dashboard-stats";

export const IncomeByTreatmentWidget: React.FC = () => {
  const { data: telemetry, isLoading } = useAdminDashboardTelemetry();
  const treatments = telemetry?.incomeByTreatment ?? [];

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col justify-between h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">Income By Service</h5>
      </div>

      <div className="p-4 space-y-3.5 flex-1 divide-y divide-slate-100 dark:divide-slate-800/60">
        {isLoading ? (
          <div className="py-8 flex items-center justify-center text-xs text-muted-foreground gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading revenue breakdown...
          </div>
        ) : treatments.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">No invoiced clinical items yet.</div>
        ) : (
          treatments.map((item, index) => (
            <div key={item.name} className={`flex items-center justify-between gap-3 ${index > 0 ? "pt-3" : ""}`}>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-0.5 truncate">{item.name}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{item.appointments} Line Items</p>
              </div>
              <h6 className="text-xs font-bold text-slate-900 dark:text-slate-100 font-mono shrink-0">
                ${item.revenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h6>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
