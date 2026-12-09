/**
 * @file PharmacySalesTrendChart.tsx
 * @description Dispensed volume & revenue chart backed by /clinic/dashboard/pharmacist telemetry.
 * @module features/pharmacist-dashboard/components/PharmacySalesTrendChart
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
import { usePharmacistTelemetry } from "@/lib/hooks/use-dashboard-stats";

export const PharmacySalesTrendChart: React.FC = () => {
  const { data: telemetry, isLoading } = usePharmacistTelemetry();
  const rows = telemetry?.dispenseTrend ?? [];

  const option = {
    tooltip: { trigger: "axis" },
    legend: { bottom: 0 },
    grid: { top: 20, right: 16, bottom: 38, left: 16, containLabel: true },
    xAxis: { type: "category", data: rows.map((r) => r.label) },
    yAxis: { type: "value", minInterval: 1 },
    series: [
      { name: "Units Prescribed", type: "bar", data: rows.map((r) => r.dispensedCount), itemStyle: { color: "#2E37A4" } },
      { name: "Estimated Value ($)", type: "line", data: rows.map((r) => r.revenue), itemStyle: { color: "#10b981" } },
    ],
  };

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold">Medication Demand & Dispensing Volume</CardTitle>
      </CardHeader>
      <CardContent className="p-4 h-[260px]">
        {isLoading ? (
          <div className="h-full flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading chart...
          </div>
        ) : rows.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-muted-foreground">No dispensing data available yet.</div>
        ) : (
          <ReactECharts option={option} style={{ height: "100%", width: "100%" }} opts={{ renderer: "svg" }} />
        )}
      </CardContent>
    </Card>
  );
};
