/**
 * @file NurseWardOccupancyChart.tsx
 * @description Outpatient specialty patient distribution donut backed by /clinic/dashboard/nurse.
 * @module features/nurse-dashboard/components/NurseWardOccupancyChart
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

export const NurseWardOccupancyChart: React.FC = () => {
  const { data: telemetry, isLoading } = useNurseTelemetry();
  const mix = telemetry?.specialtyMix ?? [];

  const option = {
    tooltip: { trigger: "item", formatter: "{b}: {c} patients ({d}%)" },
    legend: { bottom: 0, textStyle: { fontSize: 11 } },
    series: [
      {
        type: "pie",
        radius: ["45%", "75%"],
        data: mix.map((m) => ({ name: m.department, value: m.patientsCount })),
      },
    ],
  };

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold">Specialty Care Distribution</CardTitle>
      </CardHeader>
      <CardContent className="p-4 h-[260px]">
        {isLoading ? (
          <div className="h-full flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading care load...
          </div>
        ) : mix.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-muted-foreground">No specialty triage data yet.</div>
        ) : (
          <ReactECharts option={option} style={{ height: "100%", width: "100%" }} opts={{ renderer: "svg" }} />
        )}
      </CardContent>
    </Card>
  );
};
