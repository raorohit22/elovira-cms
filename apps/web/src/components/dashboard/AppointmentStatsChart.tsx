/**
 * @file AppointmentStatsChart.tsx
 * @description Enterprise stacked bar analytics visualization displaying appointment statistics matching index.html.
 *
 * Visualizes appointment statistics via Apache ECharts:
 * - Stacked bar chart broken down by appointment status: Completed, Ongoing, Rescheduled.
 * - Reactive dropdown toggle supporting Monthly, Weekly, and Yearly timelines.
 * - Dynamic 4 KPI counter tiles matching preclinic index.html exactly:
 *   (All Appointments, Cancelled, Reschedule, Completed).
 * - Light and Dark theme mode responsiveness using themeMode from layout store.
 * - Precision axis formatting with 'K' units for thousands notation.
 *
 * @module components/dashboard/AppointmentStatsChart
 */

import React, { useState, useMemo } from "react";
import { ChevronDown } from "lucide-react";
import ReactECharts from "echarts-for-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLayoutStore } from "@/store/layout";

type TimePeriod = "Monthly" | "Weekly" | "Yearly";

interface PeriodData {
  categories: string[];
  completed: number[];
  ongoing: number[];
  rescheduled: number[];
  kpis: {
    allAppointments: number | string;
    cancelled: number | string;
    reschedule: number | string;
    completed: number | string;
  };
  yAxisMax: number;
}

const STATS_DATA: Record<TimePeriod, PeriodData> = {
  Monthly: {
    categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    completed: [800, 1000, 1200, 1300, 1500, 700, 900, 1000, 1600, 1500, 1200, 1100],
    ongoing: [700, 900, 1100, 1000, 1100, 600, 800, 950, 1300, 1200, 1000, 950],
    rescheduled: [600, 700, 1100, 1100, 1900, 500, 700, 850, 1500, 1600, 900, 850],
    kpis: {
      allAppointments: "6,314",
      cancelled: "456",
      reschedule: "745",
      completed: "4,578",
    },
    yAxisMax: 5000,
  },
  Weekly: {
    categories: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    completed: [120, 150, 180, 140, 210, 170, 90],
    ongoing: [90, 110, 130, 105, 160, 125, 70],
    rescheduled: [30, 45, 50, 40, 65, 35, 20],
    kpis: {
      allAppointments: "1,425",
      cancelled: "82",
      reschedule: "145",
      completed: "1,060",
    },
    yAxisMax: 500,
  },
  Yearly: {
    categories: ["2020", "2021", "2022", "2023", "2024", "2025"],
    completed: [11200, 13400, 15800, 18200, 21400, 23500],
    ongoing: [3200, 4100, 4800, 5200, 6100, 6900],
    rescheduled: [1800, 2200, 2500, 3100, 3400, 3800],
    kpis: {
      allAppointments: "34,200",
      cancelled: "2,150",
      reschedule: "3,800",
      completed: "23,500",
    },
    yAxisMax: 35000,
  },
};

export const AppointmentStatsChart: React.FC = () => {
  const [period, setPeriod] = useState<TimePeriod>("Monthly");
  const { themeMode } = useLayoutStore();
  const isDark = themeMode === "dark";

  const currentData = STATS_DATA[period];

  const chartOptions = useMemo(() => {
    const textColor = isDark ? "#94a3b8" : "#64748b";
    const gridLineColor = isDark ? "#334155" : "#e2e8f0";

    return {
      grid: {
        top: 25,
        right: 15,
        bottom: 45,
        left: 15,
        containLabel: true,
      },
      legend: {
        show: true,
        bottom: 0,
        icon: "circle",
        itemWidth: 10,
        itemHeight: 10,
        itemGap: 24,
        textStyle: {
          color: textColor,
          fontSize: 12,
          fontWeight: 500,
        },
        data: ["Completed", "Ongoing", "Rescheduled"],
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
          return `<div style="min-width: 130px;">${header}${rows}</div>`;
        },
      },
      xAxis: {
        type: "category",
        data: currentData.categories,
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
        max: currentData.yAxisMax,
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
          formatter: (value: number) => {
            if (value === 0) return "0";
            if (value >= 1000) return `${value / 1000}K`;
            return `${value}`;
          },
        },
      },
      series: [
        {
          name: "Completed",
          type: "bar",
          stack: "total",
          barWidth: period === "Weekly" ? 28 : period === "Yearly" ? 32 : 18,
          itemStyle: {
            color: "#00D1D1",
            borderRadius: [0, 0, 0, 0],
          },
          data: currentData.completed,
        },
        {
          name: "Ongoing",
          type: "bar",
          stack: "total",
          barWidth: period === "Weekly" ? 28 : period === "Yearly" ? 32 : 18,
          itemStyle: {
            color: "#1E90FF",
            borderRadius: [0, 0, 0, 0],
          },
          data: currentData.ongoing,
        },
        {
          name: "Rescheduled",
          type: "bar",
          stack: "total",
          barWidth: period === "Weekly" ? 28 : period === "Yearly" ? 32 : 18,
          itemStyle: {
            color: "#3B28CC",
            borderRadius: [3, 3, 0, 0],
          },
          data: currentData.rescheduled,
        },
      ],
    };
  }, [currentData, isDark, period]);

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Appointment Statistics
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

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col">
        {/* 4 Counter KPI Tiles */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 p-2.5 text-center rounded-xs">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 flex items-center justify-center gap-1.5 truncate font-medium">
              <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
              All Appointments
            </p>
            <h5 className="text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              {currentData.kpis.allAppointments}
            </h5>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 p-2.5 text-center rounded-xs">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 flex items-center justify-center gap-1.5 truncate font-medium">
              <span className="w-2 h-2 rounded-full bg-danger shrink-0" />
              Cancelled
            </p>
            <h5 className="text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              {currentData.kpis.cancelled}
            </h5>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 p-2.5 text-center rounded-xs">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 flex items-center justify-center gap-1.5 truncate font-medium">
              <span className="w-2 h-2 rounded-full bg-warning shrink-0" />
              Reschedule
            </p>
            <h5 className="text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              {currentData.kpis.reschedule}
            </h5>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 p-2.5 text-center rounded-xs">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 flex items-center justify-center gap-1.5 truncate font-medium">
              <span className="w-2 h-2 rounded-full bg-success shrink-0" />
              Completed
            </p>
            <h5 className="text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              {currentData.kpis.completed}
            </h5>
          </div>
        </div>

        {/* ECharts Stacked Bar Chart */}
        <div className="w-full h-[260px]">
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
