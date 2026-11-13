/**
 * @file PharmacySalesTrendChart.tsx
 * @description Pharmacist Dashboard Medicine Sales Trend combo bar/line chart matching pharmacist-dashboard.html lines 468-489 and pharmacy-sales-trend.
 *
 * @module features/pharmacist-dashboard/components/PharmacySalesTrendChart
 */

import React, { useState } from "react";
import ReactECharts from "echarts-for-react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLayoutStore } from "@/store/layout";

export const PharmacySalesTrendChart: React.FC = () => {
  const [period, setPeriod] = useState<"This Week" | "This Month" | "This Year">("This Week");
  const { themeMode } = useLayoutStore();
  const isDark = themeMode === "dark";

  const chartData = {
    "This Week": {
      categories: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      unitsSold: [180, 210, 165, 240, 200, 260, 230],
      revenue: [12, 15, 11, 18, 14, 19, 17],
    },
    "This Month": {
      categories: ["Week 1", "Week 2", "Week 3", "Week 4"],
      unitsSold: [850, 920, 880, 960],
      revenue: [62, 70, 65, 75],
    },
    "This Year": {
      categories: ["Q1", "Q2", "Q3", "Q4"],
      unitsSold: [2600, 3100, 2900, 3400],
      revenue: [210, 245, 230, 275],
    },
  };

  const current = chartData[period];

  const option = {
    tooltip: { trigger: "axis" },
    legend: {
      data: ["Units Sold", "Revenue ($00s)"],
      top: "0%",
      right: "0%",
      textStyle: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 11 },
    },
    grid: { left: "3%", right: "3%", bottom: "3%", top: "14%", containLabel: true },
    xAxis: {
      type: "category",
      data: current.categories,
      axisLabel: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 11 },
      axisLine: { lineStyle: { color: isDark ? "#334155" : "#e2e8f0" } },
    },
    yAxis: [
      {
        type: "value",
        name: "Units",
        nameTextStyle: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 10 },
        splitLine: { lineStyle: { color: isDark ? "#334155" : "#e2e8f0", type: "dashed" } },
        axisLabel: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 11 },
      },
      {
        type: "value",
        name: "Revenue",
        nameTextStyle: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 10 },
        splitLine: { show: false },
        axisLabel: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 11 },
      },
    ],
    series: [
      {
        name: "Units Sold",
        type: "bar",
        data: current.unitsSold,
        barWidth: 20,
        itemStyle: { color: "#0E9384", borderRadius: [3, 3, 0, 0] },
      },
      {
        name: "Revenue ($00s)",
        type: "line",
        yAxisIndex: 1,
        smooth: true,
        data: current.revenue,
        lineStyle: { color: "#3550DC", width: 3 },
        itemStyle: { color: "#3550DC" },
      },
    ],
  };

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-0">
          Medicine Sales Trend
        </h5>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs rounded-xs border-slate-200 dark:border-slate-700 shadow-xs flex items-center gap-1 font-medium bg-transparent text-slate-700 dark:text-slate-200"
            >
              {period} <ChevronDown className="w-3 h-3 text-slate-400" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-28 rounded-xs">
            <DropdownMenuItem
              onClick={() => setPeriod("This Week")}
              className="text-xs cursor-pointer"
            >
              This Week
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setPeriod("This Month")}
              className="text-xs cursor-pointer"
            >
              This Month
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setPeriod("This Year")}
              className="text-xs cursor-pointer"
            >
              This Year
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="p-4 flex-1">
        <div className="h-[280px] w-full">
          <ReactECharts option={option} style={{ height: "100%", width: "100%" }} />
        </div>
      </div>
    </div>
  );
};
