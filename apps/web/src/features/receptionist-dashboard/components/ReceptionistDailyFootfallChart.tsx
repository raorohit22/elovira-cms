/**
 * @file ReceptionistDailyFootfallChart.tsx
 * @description 7-day appointments vs walk-ins bar chart fed by /clinic/dashboard/receptionist.
 * @module features/receptionist-dashboard/components/ReceptionistDailyFootfallChart
 */

import React from "react";
import ReactECharts from "echarts-for-react";
import { Loader2 } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@elovira/ui";
import { useLayoutStore } from "@/store/layout";
import { useReceptionistTelemetry } from "@/lib/hooks/use-dashboard-stats";

export const ReceptionistDailyFootfallChart: React.FC = () => {
  const { resolvedTheme } = useLayoutStore();
  const isDark = resolvedTheme === "dark";
  const { data: telemetry, isLoading } = useReceptionistTelemetry();
  const rows = telemetry?.dailyFootfall ?? [];

  const option = {
    tooltip: { trigger: "axis" },
    legend: { bottom: 0, textStyle: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 12 } },
    grid: { top: 20, right: 16, bottom: 40, left: 16, containLabel: true },
    xAxis: {
      type: "category",
      data: rows.map((r) => r.day),
      axisLabel: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 11 },
    },
    yAxis: {
      type: "value",
      minInterval: 1,
      axisLabel: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 11 },
      splitLine: { lineStyle: { color: isDark ? "#334155" : "#e2e8f0", type: "dashed" } },
    },
    series: [
      { name: "Appointments", type: "bar", data: rows.map((r) => r.appointments), itemStyle: { color: "#2563EB" } },
      { name: "Walk-ins", type: "bar", data: rows.map((r) => r.walkIns), itemStyle: { color: "#00D1D1" } },
    ],
  };

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold">7-Day Patient Footfall</CardTitle>
      </CardHeader>
      <CardContent className="p-4 h-[260px]">
        {isLoading ? (
          <div className="h-full flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading footfall metrics...
          </div>
        ) : (
          <ReactECharts option={option} style={{ height: "100%", width: "100%" }} opts={{ renderer: "svg" }} />
        )}
      </CardContent>
    </Card>
  );
};
