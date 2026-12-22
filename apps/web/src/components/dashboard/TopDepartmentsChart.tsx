/**
 * @file TopDepartmentsChart.tsx
 * @description Specialty distribution donut powered by live /clinic/dashboard/admin telemetry.
 * @module components/dashboard/TopDepartmentsChart
 */

import React from "react";
import ReactECharts from "echarts-for-react";
import { Loader2 } from "lucide-react";
import { useAdminDashboardTelemetry } from "@/lib/hooks/use-dashboard-stats";

const SLICE_COLORS = ["#2563EB", "#4F46E5", "#0B1F44", "#27AE60", "#00D3C7"];

export const TopDepartmentsChart: React.FC = () => {
  const { data: telemetry, isLoading } = useAdminDashboardTelemetry();
  const departments = telemetry?.topDepartments ?? [];

  const chartOptions = {
    tooltip: { trigger: "item", formatter: "{b}: {c} visits ({d}%)" },
    legend: { show: false },
    series: [
      {
        name: "Departments",
        type: "pie",
        radius: ["55%", "80%"],
        label: { show: false },
        data: departments.map((dept, i) => ({
          value: dept.count,
          name: dept.specialty,
          itemStyle: { color: SLICE_COLORS[i % SLICE_COLORS.length] },
        })),
      },
    ],
  };

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col justify-between h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">Top Clinical Departments</h5>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-center">
        {isLoading ? (
          <div className="h-48 flex items-center justify-center text-xs text-muted-foreground gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading departments...
          </div>
        ) : departments.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-xs text-muted-foreground">No department volume data yet.</div>
        ) : (
          <>
            <div className="h-48 w-full">
              <ReactECharts option={chartOptions} style={{ height: "100%", width: "100%" }} opts={{ renderer: "svg" }} />
            </div>
            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 mt-2 text-xs">
              {departments.slice(0, 4).map((dept, i) => (
                <div key={dept.specialty} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 truncate">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: SLICE_COLORS[i % SLICE_COLORS.length] }} />
                    <span className="truncate">{dept.specialty}</span>
                  </span>
                  <span className="font-semibold">{dept.count}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
