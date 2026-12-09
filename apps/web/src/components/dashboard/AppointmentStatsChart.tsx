/**
 * @file AppointmentStatsChart.tsx
 * @description Live stacked bar analytics chart fed by /clinic/dashboard/admin appointmentSeries.
 * @module components/dashboard/AppointmentStatsChart
 */

import React, { useMemo, useState } from "react";
import { ChevronDown, Loader2 } from "lucide-react";
import ReactECharts from "echarts-for-react";
import type { DashboardPeriod } from "@elovira/contracts";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLayoutStore } from "@/store/layout";
import { useAdminDashboardTelemetry } from "@/lib/hooks/use-dashboard-stats";

interface TooltipSeriesItem {
  axisValue?: string;
  color?: string;
  seriesName?: string;
  value?: number;
}

export const AppointmentStatsChart: React.FC = () => {
  const [period, setPeriod] = useState<DashboardPeriod>("Monthly");
  const { themeMode } = useLayoutStore();
  const isDark = themeMode === "dark";
  const { data: telemetry, isLoading } = useAdminDashboardTelemetry();

  const currentSeries = useMemo(() => {
    const empty = { categories: [], total: [], completed: [], cancelled: [] };
    return telemetry?.appointmentSeries[period] ?? empty;
  }, [telemetry, period]);

  const kpis = useMemo(() => {
    const totalSum = currentSeries.total.reduce((acc, n) => acc + n, 0);
    const completedSum = currentSeries.completed.reduce((acc, n) => acc + n, 0);
    const cancelledSum = currentSeries.cancelled.reduce((acc, n) => acc + n, 0);
    const ongoingSum = Math.max(0, totalSum - completedSum - cancelledSum);
    return {
      allAppointments: totalSum.toLocaleString(),
      cancelled: cancelledSum.toLocaleString(),
      ongoing: ongoingSum.toLocaleString(),
      completed: completedSum.toLocaleString(),
    };
  }, [currentSeries]);

  const chartOptions = useMemo(() => {
    const textColor = isDark ? "#94a3b8" : "#64748b";
    const gridLineColor = isDark ? "#334155" : "#e2e8f0";
    const ongoingData = currentSeries.total.map((tot, idx) =>
      Math.max(0, tot - (currentSeries.completed[idx] ?? 0) - (currentSeries.cancelled[idx] ?? 0)),
    );

    return {
      grid: { top: 20, right: 15, bottom: 45, left: 15, containLabel: true },
      legend: {
        show: true,
        bottom: 0,
        icon: "circle",
        itemWidth: 10,
        itemHeight: 10,
        textStyle: { color: textColor, fontSize: 12 },
        data: ["Completed", "Ongoing", "Cancelled"],
      },
      tooltip: {
        trigger: "axis",
        backgroundColor: isDark ? "#1e293b" : "#ffffff",
        borderColor: gridLineColor,
        textStyle: { color: isDark ? "#f8fafc" : "#0f172a", fontSize: 12 },
        formatter: (params: TooltipSeriesItem[]) => {
          if (!params || !params.length) return "";
          const header = `<div class="font-bold mb-1">${params[0].axisValue || ""}</div>`;
          const rows = params
            .map(
              (item) =>
                `<div class="flex items-center justify-between gap-4 text-xs"><span>${item.seriesName || ""}</span><strong>${Number(item.value ?? 0).toLocaleString()}</strong></div>`,
            )
            .join("");
          return `${header}${rows}`;
        },
      },
      xAxis: {
        type: "category",
        data: currentSeries.categories,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: textColor, fontSize: 12 },
      },
      yAxis: {
        type: "value",
        minInterval: 1,
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { lineStyle: { color: gridLineColor, type: "dashed" } },
        axisLabel: { color: textColor, fontSize: 12 },
      },
      series: [
        { name: "Completed", type: "bar", stack: "total", itemStyle: { color: "#00D1D1" }, data: currentSeries.completed },
        { name: "Ongoing", type: "bar", stack: "total", itemStyle: { color: "#1E90FF" }, data: ongoingData },
        { name: "Cancelled", type: "bar", stack: "total", itemStyle: { color: "#EF4444" }, data: currentSeries.cancelled },
      ],
    };
  }, [currentSeries, isDark]);

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">Appointment Statistics</h5>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-7 text-xs rounded-xs">
              {period} <ChevronDown className="w-3 h-3 ml-1 text-slate-400" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-28 rounded-xs">
            {(["Monthly", "Weekly", "Yearly"] as DashboardPeriod[]).map((p) => (
              <DropdownMenuItem key={p} onClick={() => setPeriod(p)} className="text-xs cursor-pointer">
                {p}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          <div className="bg-slate-50 dark:bg-slate-800/60 border p-2.5 text-center rounded-xs">
            <p className="text-xs text-slate-500 mb-1">All Appointments</p>
            <h5 className="text-lg font-bold">{kpis.allAppointments}</h5>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/60 border p-2.5 text-center rounded-xs">
            <p className="text-xs text-slate-500 mb-1">Cancelled</p>
            <h5 className="text-lg font-bold">{kpis.cancelled}</h5>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/60 border p-2.5 text-center rounded-xs">
            <p className="text-xs text-slate-500 mb-1">Active / Scheduled</p>
            <h5 className="text-lg font-bold">{kpis.ongoing}</h5>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/60 border p-2.5 text-center rounded-xs">
            <p className="text-xs text-slate-500 mb-1">Completed</p>
            <h5 className="text-lg font-bold">{kpis.completed}</h5>
          </div>
        </div>

        <div className="w-full h-[260px]">
          {isLoading ? (
            <div className="h-full flex items-center justify-center text-xs text-muted-foreground gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading chart data...
            </div>
          ) : currentSeries.categories.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
              No appointment data recorded for this timeframe yet.
            </div>
          ) : (
            <ReactECharts option={chartOptions} style={{ height: "100%", width: "100%" }} opts={{ renderer: "svg" }} notMerge />
          )}
        </div>
      </div>
    </div>
  );
};
