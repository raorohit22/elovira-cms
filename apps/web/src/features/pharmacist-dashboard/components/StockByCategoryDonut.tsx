/**
 * @file StockByCategoryDonut.tsx
 * @description Dosage form stock breakdown donut backed by /clinic/dashboard/pharmacist telemetry.
 * @module features/pharmacist-dashboard/components/StockByCategoryDonut
 */

import React from "react";
import ReactECharts from "echarts-for-react";
import { Loader2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { usePharmacistTelemetry } from "@/lib/hooks/use-dashboard-stats";

export const StockByCategoryDonut: React.FC = () => {
  const { data: telemetry, isLoading } = usePharmacistTelemetry();
  const categories = telemetry?.stockByCategory ?? [];

  const option = {
    tooltip: { trigger: "item", formatter: "{b}: {c} units ({d}%)" },
    legend: { bottom: 0, textStyle: { fontSize: 11 } },
    series: [
      {
        type: "pie",
        radius: ["45%", "75%"],
        data: categories.map((c) => ({ name: c.category, value: c.totalStock })),
      },
    ],
  };

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold">Inventory by Dosage Form</CardTitle>
      </CardHeader>
      <CardContent className="p-4 h-[260px]">
        {isLoading ? (
          <div className="h-full flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading stock composition...
          </div>
        ) : categories.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-muted-foreground">No stock batches recorded.</div>
        ) : (
          <ReactECharts option={option} style={{ height: "100%", width: "100%" }} opts={{ renderer: "svg" }} />
        )}
      </CardContent>
    </Card>
  );
};
