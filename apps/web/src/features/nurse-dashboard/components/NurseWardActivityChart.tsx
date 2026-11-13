/**
 * @file NurseWardActivityChart.tsx
 * @description Weekly Ward Activity chart by shift matching nurse-dashboard.html lines 640-652 and #nurse-ward-activity.
 *
 * @module features/nurse-dashboard/components/NurseWardActivityChart
 */

import React from "react";
import ReactECharts from "echarts-for-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useLayoutStore } from "@/store/layout";

export const NurseWardActivityChart: React.FC = () => {
  const { themeMode } = useLayoutStore();
  const isDark = themeMode === "dark";

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const option = {
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
      backgroundColor: isDark ? "#1e293b" : "#ffffff",
      borderColor: isDark ? "#334155" : "#e2e8f0",
      textStyle: {
        color: isDark ? "#f8fafc" : "#0f172a",
        fontSize: 12,
      },
    },
    legend: {
      data: ["Morning", "Afternoon", "Evening", "Night"],
      top: "0%",
      right: "0%",
      textStyle: {
        color: isDark ? "#94a3b8" : "#64748b",
        fontSize: 11,
      },
    },
    grid: {
      left: "3%",
      right: "3%",
      bottom: "3%",
      top: "14%",
      containLabel: true,
    },
    xAxis: {
      type: "category",
      data: days,
      axisLine: {
        lineStyle: { color: isDark ? "#334155" : "#e2e8f0" },
      },
      axisLabel: {
        color: isDark ? "#94a3b8" : "#64748b",
        fontSize: 11,
      },
    },
    yAxis: {
      type: "value",
      splitLine: {
        lineStyle: {
          color: isDark ? "#1e293b" : "#f1f5f9",
          type: "dashed",
        },
      },
      axisLabel: {
        color: isDark ? "#94a3b8" : "#64748b",
        fontSize: 11,
      },
    },
    series: [
      {
        name: "Morning",
        type: "bar",
        stack: "total",
        itemStyle: { color: "#3550DC" },
        data: [48, 52, 39, 55, 46, 33, 28],
      },
      {
        name: "Afternoon",
        type: "bar",
        stack: "total",
        itemStyle: { color: "#0E9384" },
        data: [35, 40, 28, 44, 38, 30, 22],
      },
      {
        name: "Evening",
        type: "bar",
        stack: "total",
        itemStyle: { color: "#F59E0B" },
        data: [24, 31, 18, 29, 33, 40, 26],
      },
      {
        name: "Night",
        type: "bar",
        stack: "total",
        borderRadius: [4, 4, 0, 0],
        itemStyle: { color: "#6366F1" },
        data: [12, 18, 9, 22, 15, 27, 20],
      },
    ],
  };

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="pb-2 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold text-foreground">
          Weekly Ward Activity
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4">
        <ReactECharts
          option={option}
          style={{ height: "240px", width: "100%" }}
          notMerge={true}
          lazyUpdate={true}
        />
      </CardContent>
    </Card>
  );
};
