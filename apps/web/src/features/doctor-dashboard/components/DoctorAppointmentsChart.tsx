/**
 * @file DoctorAppointmentsChart.tsx
 * @description Appointments volume analytics chart for Doctor Dashboard wired to live PostgreSQL aggregates.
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
import { useDoctorDashboard, type DoctorDashboardData } from "@/lib/hooks/use-doctor-portal";

type TimelineFilter = "Monthly" | "Weekly" | "Yearly";

interface ChartDataSet {
  categories: string[];
  total: number[];
  completed: number[];
  maxVal: number;
}

const DEFAULT_APPOINTMENTS_DATA: Record<TimelineFilter, ChartDataSet> = {
  Monthly: {
    categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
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

interface DoctorAppointmentsChartProps {
  chartData?: DoctorDashboardData["chartData"];
}

export const DoctorAppointmentsChart: React.FC<DoctorAppointmentsChartProps> = ({
  chartData: propChartData,
}) => {
  const [period, setPeriod] = useState<TimelineFilter>("Monthly");
  const { themeMode } = useLayoutStore();
  const isDark = themeMode === "dark";

  const { data: dashboardData } = useDoctorDashboard();
  const activeDataset = (propChartData ?? dashboardData?.chartData)?.[period] ?? DEFAULT_APPOINTMENTS_DATA[period];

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
        formatter: (params: Array<{ axisValue: string; color: string; seriesName: string; value: number }>) => {
          if (!params || !params.length) return "";
          const header = `<div class="font-bold mb-1.5">${params[0].axisValue}</div>`;
          const rows = params
            .map((item) => `
              <div class="flex items-center justify-between gap-4 py-0.5 text-xs">
                <span class="flex items-center gap-1.5">
                  <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background-color:${item.color};"></span>
                  <span>${item.seriesName}</span>
                </span>
                <span class="font-bold">${Number(item.value).toLocaleString()}</span>
              </div>
            `)
            .join("");
          return `<div style="min-width: 140px;">${header}${rows}</div>`;
        },
      },
      xAxis: {
        type: "category",
        data: activeDataset.categories,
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
        max: activeDataset.maxVal || 10,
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
          data: activeDataset.total,
        },
        {
          name: "Completed Appointments",
          type: "line",
          smooth: true,
          showSymbol: false,
          itemStyle: {
            color: "#00B96B",
          },
          lineStyle: {
            width: 3,
            color: "#00B96B",
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: "rgba(0, 185, 107, 0.25)" },
              { offset: 1, color: "rgba(0, 185, 107, 0.0)" },
            ]),
          },
          data: activeDataset.completed,
        },
      ],
    };
  }, [activeDataset, isDark, period]);

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col justify-between h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div>
          <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Appointments
          </h5>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-0">
            Total appointments & completed visits
          </p>
        </div>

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
          <DropdownMenuContent align="end" className="w-32 rounded-xs">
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

      {/* Chart Canvas */}
      <div className="p-4 flex-1 min-h-[280px]">
        <ReactECharts
          option={chartOptions}
          style={{ height: "100%", width: "100%", minHeight: "260px" }}
          opts={{ renderer: "svg" }}
        />
      </div>
    </div>
  );
};
