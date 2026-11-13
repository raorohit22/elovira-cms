/**
 * @file ReceptionistDailyFootfallChart.tsx
 * @description Daily footfall line & area chart matching receptionist-dashboard.html lines 486-500 and #receptionist-footfall.
 *
 * @module features/receptionist-dashboard/components/ReceptionistDailyFootfallChart
 */

import React from "react";
import ReactECharts from "echarts-for-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useLayoutStore } from "@/store/layout";

export const ReceptionistDailyFootfallChart: React.FC = () => {
  const { themeMode } = useLayoutStore();
  const isDark = themeMode === "dark";

  const categories = ["8AM", "9AM", "10AM", "11AM", "12PM", "1PM", "2PM", "3PM"];
  const checkedIn = [4, 9, 14, 20, 16, 12, 8, 5];
  const completed = [2, 6, 11, 17, 15, 13, 9, 6];

  const option = {
    tooltip: {
      trigger: "axis",
      backgroundColor: isDark ? "#1e293b" : "#ffffff",
      borderColor: isDark ? "#334155" : "#e2e8f0",
      textStyle: { color: isDark ? "#f8fafc" : "#0f172a", fontSize: 12 },
    },
    grid: { left: "3%", right: "3%", bottom: "3%", top: "10%", containLabel: true },
    xAxis: {
      type: "category",
      data: categories,
      boundaryGap: false,
      axisLine: { lineStyle: { color: isDark ? "#334155" : "#e2e8f0" } },
      axisLabel: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 11 },
    },
    yAxis: {
      type: "value",
      splitLine: { lineStyle: { color: isDark ? "#1e293b" : "#f1f5f9", type: "dashed" } },
      axisLabel: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 11 },
    },
    series: [
      {
        name: "Checked In",
        type: "line",
        smooth: true,
        data: checkedIn,
        lineStyle: { width: 2.5, color: "#3550DC" },
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "rgba(53, 80, 220, 0.35)" },
              { offset: 1, color: "rgba(53, 80, 220, 0.02)" },
            ],
          },
        },
        itemStyle: { color: "#3550DC" },
      },
      {
        name: "Completed",
        type: "line",
        smooth: true,
        data: completed,
        lineStyle: { width: 2.5, color: "#0E9384" },
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "rgba(14, 147, 132, 0.35)" },
              { offset: 1, color: "rgba(14, 147, 132, 0.02)" },
            ],
          },
        },
        itemStyle: { color: "#0E9384" },
      },
    ],
  };

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold text-foreground">
          Daily Footfall
        </CardTitle>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300">
            <span className="h-2 w-2 rounded-full bg-blue-600 inline-block" />
            Checked In
          </span>
          <span className="flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300">
            <span className="h-2 w-2 rounded-full bg-teal-600 inline-block" />
            Completed
          </span>
        </div>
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
