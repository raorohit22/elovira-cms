/**
 * @file ReceptionistChannelChart.tsx
 * @description Appointments by channel donut chart matching receptionist-dashboard.html lines 503-513 and #receptionist-channel.
 *
 * @module features/receptionist-dashboard/components/ReceptionistChannelChart
 */

import React from "react";
import ReactECharts from "echarts-for-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useLayoutStore } from "@/store/layout";

export const ReceptionistChannelChart: React.FC = () => {
  const { themeMode } = useLayoutStore();
  const isDark = themeMode === "dark";

  const option = {
    tooltip: {
      trigger: "item",
      formatter: "{b}: {c} ({d}%)",
      backgroundColor: isDark ? "#1e293b" : "#ffffff",
      borderColor: isDark ? "#334155" : "#e2e8f0",
      textStyle: { color: isDark ? "#f8fafc" : "#0f172a", fontSize: 12 },
    },
    legend: {
      bottom: "0%",
      left: "center",
      textStyle: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 11 },
    },
    series: [
      {
        name: "Appointments by Channel",
        type: "pie",
        radius: ["50%", "72%"],
        center: ["50%", "45%"],
        avoidLabelOverlap: false,
        label: {
          show: true,
          position: "center",
          formatter: () => "{val|86}\n{lbl|Total Appts}",
          rich: {
            val: {
              fontSize: 22,
              fontWeight: "bold",
              color: isDark ? "#f8fafc" : "#0f172a",
              lineHeight: 28,
            },
            lbl: {
              fontSize: 11,
              color: isDark ? "#94a3b8" : "#64748b",
            },
          },
        },
        data: [
          { value: 42, name: "Online", itemStyle: { color: "#3550DC" } },
          { value: 34, name: "Walk-in", itemStyle: { color: "#9CA3AF" } },
          { value: 24, name: "Phone", itemStyle: { color: "#0E9384" } },
        ],
      },
    ],
  };

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="pb-2 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold text-foreground">
          Appointments by Channel
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4">
        <ReactECharts
          option={option}
          style={{ height: "300px", width: "100%" }}
          notMerge={true}
          lazyUpdate={true}
        />
      </CardContent>
    </Card>
  );
};
