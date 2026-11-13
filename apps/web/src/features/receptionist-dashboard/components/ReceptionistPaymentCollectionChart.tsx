/**
 * @file ReceptionistPaymentCollectionChart.tsx
 * @description Payment collection today donut chart matching receptionist-dashboard.html lines 686-710 and #receptionist-payments.
 *
 * @module features/receptionist-dashboard/components/ReceptionistPaymentCollectionChart
 */

import React from "react";
import ReactECharts from "echarts-for-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useLayoutStore } from "@/store/layout";

export const ReceptionistPaymentCollectionChart: React.FC = () => {
  const { themeMode } = useLayoutStore();
  const isDark = themeMode === "dark";

  const option = {
    tooltip: {
      trigger: "item",
      formatter: "{b}: ${c} ({d}%)",
      backgroundColor: isDark ? "#1e293b" : "#ffffff",
      borderColor: isDark ? "#334155" : "#e2e8f0",
      textStyle: { color: isDark ? "#f8fafc" : "#0f172a", fontSize: 12 },
    },
    series: [
      {
        name: "Payment Collection",
        type: "pie",
        radius: ["55%", "78%"],
        center: ["50%", "50%"],
        avoidLabelOverlap: false,
        label: {
          show: true,
          position: "center",
          formatter: () => "{val|$5,080}\n{lbl|Collected}",
          rich: {
            val: {
              fontSize: 20,
              fontWeight: "bold",
              color: isDark ? "#f8fafc" : "#0f172a",
              lineHeight: 26,
            },
            lbl: {
              fontSize: 11,
              color: isDark ? "#94a3b8" : "#64748b",
            },
          },
        },
        data: [
          { value: 2860, name: "Card", itemStyle: { color: "#0E9384" } },
          { value: 1240, name: "Cash", itemStyle: { color: "#3550DC" } },
          { value: 980, name: "Insurance", itemStyle: { color: "#E2B93B" } },
        ],
      },
    ],
  };

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="pb-2 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold text-foreground">
          Payment Collection Today
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4 space-y-3">
        <ReactECharts
          option={option}
          style={{ height: "180px", width: "100%" }}
          notMerge={true}
          lazyUpdate={true}
        />
        <div className="flex items-center justify-around border-t border-slate-100 dark:border-slate-800 pt-3">
          <div className="text-center">
            <span className="flex items-center justify-center gap-1 text-[11px] text-muted-foreground mb-0.5">
              <span className="h-2 w-2 rounded-full bg-blue-600 inline-block" />
              Cash
            </span>
            <span className="text-xs font-bold text-foreground">$1,240</span>
          </div>
          <div className="text-center">
            <span className="flex items-center justify-center gap-1 text-[11px] text-muted-foreground mb-0.5">
              <span className="h-2 w-2 rounded-full bg-teal-600 inline-block" />
              Card
            </span>
            <span className="text-xs font-bold text-foreground">$2,860</span>
          </div>
          <div className="text-center">
            <span className="flex items-center justify-center gap-1 text-[11px] text-muted-foreground mb-0.5">
              <span className="h-2 w-2 rounded-full bg-amber-500 inline-block" />
              Insurance
            </span>
            <span className="text-xs font-bold text-foreground">$980</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
