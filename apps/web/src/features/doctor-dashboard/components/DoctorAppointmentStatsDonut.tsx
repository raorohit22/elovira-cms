/**
 * @file DoctorAppointmentStatsDonut.tsx
 * @description Donut status analytics visualization for Doctor Dashboard matching doctor-dashboard.html lines 996-1035 and circle-chart-2.
 *
 * Implements:
 * - Interactive Apache ECharts Donut Chart with inner total counter.
 * - Completed (260, #27AE60), Pending (21, #E2B93B), Cancelled (50, #EF1E1E).
 * - Reactive dropdown switcher (Monthly, Weekly, Yearly).
 * - Light and Dark theme adaptation via useLayoutStore.
 *
 * @module features/doctor-dashboard/components/DoctorAppointmentStatsDonut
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

type Period = "Monthly" | "Weekly" | "Yearly";

interface DonutStats {
  completed: number;
  pending: number;
  cancelled: number;
}

const STATS_BY_PERIOD: Record<Period, DonutStats> = {
  Monthly: { completed: 260, pending: 21, cancelled: 50 },
  Weekly: { completed: 62, pending: 6, cancelled: 12 },
  Yearly: { completed: 3120, pending: 240, cancelled: 480 },
};

export const DoctorAppointmentStatsDonut: React.FC = () => {
  const [period, setPeriod] = useState<Period>("Monthly");
  const { themeMode } = useLayoutStore();
  const isDark = themeMode === "dark";

  const currentStats = STATS_BY_PERIOD[period];
  const total =
    currentStats.completed + currentStats.pending + currentStats.cancelled;

  const chartOptions = useMemo(() => {
    return {
      tooltip: {
        trigger: "item",
        backgroundColor: isDark ? "#1e293b" : "#ffffff",
        borderColor: isDark ? "#334155" : "#e2e8f0",
        borderWidth: 1,
        textStyle: {
          color: isDark ? "#f8fafc" : "#0f172a",
          fontSize: 12,
        },
        formatter: "{b}: {c} ({d}%)",
      },
      legend: {
        show: false,
      },
      series: [
        {
          name: "Appointments",
          type: "pie",
          radius: ["65%", "85%"],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 3,
            borderColor: isDark ? "#0f172a" : "#ffffff",
            borderWidth: 2,
          },
          label: {
            show: true,
            position: "center",
            formatter: () => `{total|${total}}\n{label|Total}`,
            rich: {
              total: {
                fontSize: 22,
                fontWeight: "bold",
                color: isDark ? "#f8fafc" : "#0f172a",
                lineHeight: 28,
              },
              label: {
                fontSize: 12,
                color: isDark ? "#94a3b8" : "#64748b",
                lineHeight: 16,
              },
            },
          },
          emphasis: {
            scale: true,
            scaleSize: 5,
          },
          data: [
            {
              value: currentStats.completed,
              name: "Completed",
              itemStyle: { color: "#27AE60" },
            },
            {
              value: currentStats.pending,
              name: "Pending",
              itemStyle: { color: "#E2B93B" },
            },
            {
              value: currentStats.cancelled,
              name: "Cancelled",
              itemStyle: { color: "#EF1E1E" },
            },
          ],
        },
      ],
    };
  }, [currentStats, isDark, total]);

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col justify-between h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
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
      <div className="p-4 flex-1 flex flex-col justify-center">
        {/* Donut Chart */}
        <div className="w-full h-[180px]">
          <ReactECharts
            option={chartOptions}
            style={{ height: "100%", width: "100%" }}
            opts={{ renderer: "svg" }}
            notMerge={true}
          />
        </div>

        {/* Legend / Metrics Footer */}
        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-0.5 flex items-center justify-center gap-1 font-medium">
              <span className="w-2 h-2 rounded-full bg-[#27AE60]" />
              Completed
            </p>
            <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-0">
              {currentStats.completed}
            </h5>
          </div>

          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-0.5 flex items-center justify-center gap-1 font-medium">
              <span className="w-2 h-2 rounded-full bg-[#E2B93B]" />
              Pending
            </p>
            <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-0">
              {currentStats.pending}
            </h5>
          </div>

          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-0.5 flex items-center justify-center gap-1 font-medium">
              <span className="w-2 h-2 rounded-full bg-[#EF1E1E]" />
              Cancelled
            </p>
            <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-0">
              {currentStats.cancelled}
            </h5>
          </div>
        </div>
      </div>
    </div>
  );
};
