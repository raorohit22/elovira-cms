/**
 * @file NurseWardOccupancyChart.tsx
 * @description Ward Occupancy radial/donut chart matching nurse-dashboard.html lines 489-499 and #nurse-ward-occupancy.
 *
 * @module features/nurse-dashboard/components/NurseWardOccupancyChart
 */

import React from "react";
import ReactECharts from "echarts-for-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useLayoutStore } from "@/store/layout";

export const NurseWardOccupancyChart: React.FC = () => {
  const { themeMode } = useLayoutStore();
  const isDark = themeMode === "dark";

  const option = {
    tooltip: {
      trigger: "item",
      formatter: "{b}: {c}%",
      backgroundColor: isDark ? "#1e293b" : "#ffffff",
      borderColor: isDark ? "#334155" : "#e2e8f0",
      textStyle: {
        color: isDark ? "#f8fafc" : "#0f172a",
        fontSize: 12,
      },
    },
    legend: {
      bottom: "0%",
      left: "center",
      textStyle: {
        color: isDark ? "#94a3b8" : "#64748b",
        fontSize: 12,
      },
    },
    series: [
      {
        name: "Ward Occupancy",
        type: "pie",
        radius: ["48%", "72%"],
        center: ["50%", "45%"],
        avoidLabelOverlap: false,
        label: {
          show: true,
          position: "center",
          formatter: () => "{val|64%}\n{lbl|Avg Occupancy}",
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
        emphasis: {
          label: {
            show: true,
          },
        },
        data: [
          { value: 82, name: "ICU", itemStyle: { color: "#E70D0D" } },
          { value: 64, name: "General Ward", itemStyle: { color: "#3550DC" } },
          { value: 45, name: "Pediatric", itemStyle: { color: "#0E9384" } },
        ],
      },
    ],
  };

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="pb-2 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold text-foreground">
          Ward Occupancy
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
