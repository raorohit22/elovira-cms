/**
 * @file DoctorAppointmentsChart.tsx
 * @description Appointments volume analytics chart for Doctor Dashboard matching doctor-dashboard.html lines 600-630 and s-col-20.
 *
 * Implements:
 * - Mixed Bar + Area smooth line chart via Apache ECharts.
 * - Reactive timeline selector (Monthly, Weekly, Yearly).
 * - Series 1: Total Appointments (bar with rounded top, #3B28CC).
 * - Series 2: Completed Appointments (smooth area line, #00B96B).
 * - Light and Dark theme adaptation via useLayoutStore.
 *
 * @module features/doctor-dashboard/components/DoctorAppointmentsChart
 */

import React, { useState, useMemo } from "react";
import { ChevronDown } from "lucide-react";
import ReactECharts from "echarts-for-react";
import * as echarts from "echarts";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLayoutStore } from "@/store/layout";

type TimelineFilter = "Monthly" | "Weekly" | "Yearly";

interface ChartDataSet {
  categories: string[];
  total: number[];
  completed: number[];
  maxVal: number;
}

const APPOINTMENTS_DATA: Record<TimelineFilter, ChartDataSet> = {
  Monthly: {
    categories: [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ],
    total: [360, 280, 290, 270, 340, 220, 230, 180, 260, 200, 350, 400],
    completed: [200, 195, 190, 185, 200, 160, 170, 165, 210, 215, 225, 230],
    maxVal: 450,
  },
  Weekly: {
    categories: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    total: [45, 52, 60, 48, 70, 55, 30],
    completed: [35, 42, 48, 38, 55, 40, 22],
    maxVal: 80,
  },
  Yearly: {
    categories: ["2020", "2021", "2022", "2023", "2024", "2025"],
    total: [2800, 3200, 3900, 4100, 4800, 5200],
    completed: [2100, 2500, 3100, 3300, 3900, 4300],
    maxVal: 6000,
  },
};

export const DoctorAppointmentsChart: React.FC = () => {
  const [period, setPeriod] = useState<TimelineFilter>("Monthly");
  const { themeMode } = useLayoutStore();
  const isDark = themeMode === "dark";

  const data = APPOINTMENTS_DATA[period];

  const chartOptions = useMemo(() => {
    const textColor = isDark ? "#94a3b8" : "#64748b";
    const gridLineColor = isDark ? "#334155" : "#e2e8f0";

    return {
      grid: {
        top: 20,
        right: 15,
        bottom: 30,
        left: 10,
        containLabel: true,
      },
      tooltip: {
        trigger: "axis",
        axisPointer: {
          type: "shadow",
          shadowStyle: {
            color: isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.03)",
          },
        },
        backgroundColor: isDark ? "#1e293b" : "#ffffff",
        borderColor: gridLineColor,
        borderWidth: 1,
        padding: [8, 12],
        textStyle: {
          color: isDark ? "#f8fafc" : "#0f172a",
          fontSize: 12,
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        formatter: (params: any[]) => {
          if (!params || !params.length) return "";
          const header = `<div class="font-bold mb-1.5">${params[0].axisValue}</div>`;
          const rows = params
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .map((item: any) => {
              return `
              <div class="flex items-center justify-between gap-4 py-0.5 text-xs">
                <span class="flex items-center gap-1.5">
                  <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background-color:${item.color};"></span>
                  <span>${item.seriesName}</span>
                </span>
                <span class="font-bold">${Number(item.value).toLocaleString()}</span>
              </div>
            `;
            })
            .join("");
          return `<div style="min-width: 140px;">${header}${rows}</div>`;
        },
      },
      xAxis: {
        type: "category",
        data: data.categories,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: textColor,
          fontSize: 12,
          margin: 12,
        },
      },
      yAxis: {
        type: "value",
        min: 0,
        max: data.maxVal,
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: {
          lineStyle: {
            color: gridLineColor,
            type: "dashed",
          },
        },
        axisLabel: {
          color: textColor,
          fontSize: 12,
        },
      },
      series: [
        {
          name: "Total Appointments",
          type: "bar",
          barWidth: period === "Weekly" ? 24 : period === "Yearly" ? 30 : 16,
          itemStyle: {
            color: "#3B28CC",
            borderRadius: [4, 4, 0, 0],
          },
          data: data.total,
        },
        {
          name: "Completed",
          type: "line",
          smooth: true,
          showSymbol: false,
          symbolSize: 6,
          lineStyle: {
            width: 2.5,
            color: "#00B96B",
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: "rgba(0, 185, 107, 0.35)" },
              { offset: 1, color: "rgba(0, 185, 107, 0.0)" },
            ]),
          },
          itemStyle: {
            color: "#00B96B",
          },
          data: data.completed,
        },
      ],
    };
  }, [data, isDark, period]);

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col justify-between h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Appointments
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
              onClick={() => setPeriod("Monthly")}
              className="text-xs cursor-pointer"
            >
              Monthly
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setPeriod("Weekly")}
              className="text-xs cursor-pointer"
            >
              Weekly
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setPeriod("Yearly")}
              className="text-xs cursor-pointer"
            >
              Yearly
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Chart Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        {/* Custom Legend Badges */}
        <div className="flex items-center justify-end gap-4 mb-2 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-[#3B28CC]" />
            <span className="font-medium">Total Appointments</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00B96B]" />
            <span className="font-medium">Completed Appointments</span>
          </div>
        </div>

        {/* ECharts Canvas */}
        <div className="w-full h-[250px]">
          <ReactECharts
            option={chartOptions}
            style={{ height: "100%", width: "100%" }}
            opts={{ renderer: "svg" }}
            notMerge={true}
          />
        </div>
      </div>
    </div>
  );
};
