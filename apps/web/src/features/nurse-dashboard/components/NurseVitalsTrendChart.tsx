/**
 * @file NurseVitalsTrendChart.tsx
 * @description Vitals Trend (Today) line chart with Heart Rate & SpO2 series matching nurse-dashboard.html lines 472-486.
 *
 * @module features/nurse-dashboard/components/NurseVitalsTrendChart
 */

import React from "react";
import ReactECharts from "echarts-for-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useLayoutStore } from "@/store/layout";

export const NurseVitalsTrendChart: React.FC = () => {
  const { themeMode } = useLayoutStore();
  const isDark = themeMode === "dark";

  const categories = ["6AM", "8AM", "10AM", "12PM", "2PM", "4PM", "6PM", "8PM"];
  const heartRate = [78, 82, 88, 95, 102, 96, 84, 79];
  const spO2 = [98, 97, 96, 95, 94, 95, 97, 98];

  const option = {
    tooltip: {
      trigger: "axis",
      backgroundColor: isDark ? "#1e293b" : "#ffffff",
      borderColor: isDark ? "#334155" : "#e2e8f0",
      textStyle: {
        color: isDark ? "#f8fafc" : "#0f172a",
        fontSize: 12,
      },
    },
    grid: {
      left: "3%",
      right: "4%",
      bottom: "3%",
      top: "10%",
      containLabel: true,
    },
    xAxis: {
      type: "category",
      data: categories,
      boundaryGap: false,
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
        name: "Heart Rate",
        type: "line",
        smooth: true,
        showSymbol: false,
        data: heartRate,
        lineStyle: { width: 3, color: "#E70D0D" },
        itemStyle: { color: "#E70D0D" },
      },
      {
        name: "SpO2",
        type: "line",
        smooth: true,
        showSymbol: false,
        data: spO2,
        lineStyle: { width: 3, color: "#3550DC" },
        itemStyle: { color: "#3550DC" },
      },
    ],
  };

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold text-foreground">
          Vitals Trend (Today)
        </CardTitle>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300">
            <span className="h-2 w-2 rounded-full bg-rose-600 inline-block" />
            Heart Rate
          </span>
          <span className="flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300">
            <span className="h-2 w-2 rounded-full bg-blue-600 inline-block" />
            SpO2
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
