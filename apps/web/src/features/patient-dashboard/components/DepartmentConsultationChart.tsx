/**
 * @file DepartmentConsultationChart.tsx
 * @description Consultation by department horizontal comparison bar chart matching patient-dashboard.html lines 864-890 and s-col-10.
 *
 * @module features/patient-dashboard/components/DepartmentConsultationChart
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

export const DepartmentConsultationChart: React.FC = () => {
  const [timeline, setTimeline] = useState<"Monthly" | "Weekly" | "Yearly">("Monthly");
  const { themeMode } = useLayoutStore();
  const isDark = themeMode === "dark";

  const chartDataByTimeline = {
    Monthly: {
      seriesA: [58, 64, 72, 78, 70, 37],
      seriesB: [38, 80, 20, 20, 65, 20],
    },
    Weekly: {
      seriesA: [30, 42, 50, 45, 38, 25],
      seriesB: [20, 35, 15, 18, 30, 15],
    },
    Yearly: {
      seriesA: [85, 90, 88, 95, 82, 60],
      seriesB: [65, 95, 40, 50, 75, 45],
    },
  };

  const currentData = chartDataByTimeline[timeline];
  const categories = ["Cardiology", "Urology", "Pediatrics", "Gynecology", "Psychiatrist", "General"];

  const option = {
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
    },
    legend: {
      show: true,
      top: "0%",
      right: "0%",
      textStyle: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 11 },
    },
    grid: {
      left: "3%",
      right: "4%",
      bottom: "3%",
      top: "12%",
      containLabel: true,
    },
    xAxis: {
      type: "value",
      max: 100,
      splitLine: {
        lineStyle: {
          color: isDark ? "#334155" : "#e2e8f0",
          type: "dashed",
        },
      },
      axisLabel: {
        color: isDark ? "#94a3b8" : "#64748b",
        fontSize: 11,
      },
    },
    yAxis: {
      type: "category",
      data: categories,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: isDark ? "#cbd5e1" : "#1e293b",
        fontSize: 12,
        fontWeight: 500,
      },
    },
    series: [
      {
        name: "Series A",
        type: "bar",
        data: currentData.seriesA,
        barWidth: 10,
        itemStyle: {
          color: "#3538CD",
          borderRadius: [0, 2, 2, 0],
        },
      },
      {
        name: "Series B",
        type: "bar",
        data: currentData.seriesB,
        barWidth: 10,
        itemStyle: {
          color: "#0E9384",
          borderRadius: [0, 2, 2, 0],
        },
      },
    ],
  };

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-0">
          Consultation By Department
        </h5>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs rounded-xs border-slate-200 dark:border-slate-700 shadow-xs flex items-center gap-1 font-medium bg-transparent text-slate-700 dark:text-slate-200"
            >
              {timeline} <ChevronDown className="w-3 h-3 text-slate-400" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-28 rounded-xs">
            <DropdownMenuItem
              onClick={() => setTimeline("Monthly")}
              className="text-xs cursor-pointer"
            >
              Monthly
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setTimeline("Weekly")}
              className="text-xs cursor-pointer"
            >
              Weekly
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setTimeline("Yearly")}
              className="text-xs cursor-pointer"
            >
              Yearly
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="p-4 flex-1">
        <div className="h-[300px] w-full">
          <ReactECharts option={option} style={{ height: "100%", width: "100%" }} />
        </div>
      </div>
    </div>
  );
};
