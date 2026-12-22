/**
 * @file NurseVitalsTrendChart.tsx
 * @description Live clinical vitals averages trend fed by /clinic/dashboard/nurse.
 * @module features/nurse-dashboard/components/NurseVitalsTrendChart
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
import { useNurseTelemetry } from "@/lib/hooks/use-dashboard-stats";

export const NurseVitalsTrendChart: React.FC = () => {
  const { resolvedTheme } = useLayoutStore();
  const isDark = resolvedTheme === "dark";
  const { data: telemetry, isLoading } = useNurseTelemetry();
  const rows = telemetry?.vitalsTrend ?? [];

  const option = {
    tooltip: { trigger: "axis" },
    legend: { bottom: 0, textStyle: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 11 } },
    grid: { top: 20, right: 16, bottom: 40, left: 16, containLabel: true },
    xAxis: { type: "category", data: rows.map((r) => r.label) },
    yAxis: { type: "value", splitLine: { lineStyle: { color: isDark ? "#334155" : "#e2e8f0", type: "dashed" } } },
    series: [
      { name: "Avg Pulse (bpm)", type: "line", smooth: true, data: rows.map((r) => r.avgPulse), itemStyle: { color: "#ef4444" } },
      { name: "Avg Systolic (mmHg)", type: "line", smooth: true, data: rows.map((r) => r.avgSystolic), itemStyle: { color: "#2563EB" } },
      { name: "Avg SpO2 (%)", type: "line", smooth: true, data: rows.map((r) => r.avgSpo2), itemStyle: { color: "#10b981" } },
    ],
  };

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold">7-Day Vitals Observation Trends</CardTitle>
      </CardHeader>
      <CardContent className="p-4 h-[260px]">
        {isLoading ? (
          <div className="h-full flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading vitals trends...
          </div>
        ) : rows.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-muted-foreground">No vitals trends recorded over last 7 days.</div>
        ) : (
          <ReactECharts option={option} style={{ height: "100%", width: "100%" }} opts={{ renderer: "svg" }} />
        )}
      </CardContent>
    </Card>
  );
};
