/**
 * @file ReceptionistPaymentCollectionChart.tsx
 * @description Payment tender breakdown powered by /clinic/dashboard/receptionist telemetry.
 * @module features/receptionist-dashboard/components/ReceptionistPaymentCollectionChart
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
import { useReceptionistTelemetry } from "@/lib/hooks/use-dashboard-stats";

export const ReceptionistPaymentCollectionChart: React.FC = () => {
  const { data: telemetry, isLoading } = useReceptionistTelemetry();
  const payments = telemetry?.paymentCollection ?? [];

  const option = {
    tooltip: { trigger: "item", formatter: "{b}: ${c} ({d}%)" },
    legend: { bottom: 0, textStyle: { fontSize: 11 } },
    series: [
      {
        type: "pie",
        radius: ["45%", "72%"],
        data: payments.map((p) => ({ name: p.method, value: p.amount })),
      },
    ],
  };

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold">Payment Collection Split</CardTitle>
      </CardHeader>
      <CardContent className="p-4 h-[260px]">
        {isLoading ? (
          <div className="h-full flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading payments...
          </div>
        ) : payments.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-muted-foreground">No payments collected yet.</div>
        ) : (
          <ReactECharts option={option} style={{ height: "100%", width: "100%" }} opts={{ renderer: "svg" }} />
        )}
      </CardContent>
    </Card>
  );
};
