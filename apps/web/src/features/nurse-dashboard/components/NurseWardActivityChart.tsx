/**
 * @file NurseWardActivityChart.tsx
 * @description 7-day daily vitals intake volume backed by /clinic/dashboard/nurse.
 * @module features/nurse-dashboard/components/NurseWardActivityChart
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
import { useNurseTelemetry } from "@/lib/hooks/use-dashboard-stats";

export const NurseWardActivityChart: React.FC = () => {
  const { data: telemetry, isLoading } = useNurseTelemetry();
  const rows = telemetry?.weeklyActivity ?? [];

  const option = {
    tooltip: { trigger: "axis" },
    grid: { top: 20, right: 16, bottom: 25, left: 16, containLabel: true },
    xAxis: { type: "category", data: rows.map((r) => r.day) },
    yAxis: { type: "value", minInterval: 1 },
    series: [{ name: "Observations", type: "bar", data: rows.map((r) => r.recordedCount), itemStyle: { color: "#0ea5e9" } }],
  };

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold">Weekly Nursing Vitals Activity</CardTitle>
      </CardHeader>
      <CardContent className="p-4 h-[240px]">
        {isLoading ? (
          <div className="h-full flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading activity...
          </div>
        ) : (
          <ReactECharts option={option} style={{ height: "100%", width: "100%" }} opts={{ renderer: "svg" }} />
        )}
      </CardContent>
    </Card>
  );
};
