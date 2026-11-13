/**
 * @file TopDepartmentsChart.tsx
 * @description Donut analytics visualization displaying patient volume by clinical department matching index.html.
 *
 * @module components/dashboard/TopDepartmentsChart
 */

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import ReactECharts from "echarts-for-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const TopDepartmentsChart: React.FC = () => {
  const [period, setPeriod] = useState<string>("Weekly");

  const chartOptions = {
    tooltip: {
      trigger: "item",
      formatter: "{b}: {c} patients ({d}%)",
    },
    legend: {
      show: false,
    },
    series: [
      {
        name: "Departments",
        type: "pie",
        radius: ["55%", "80%"],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 4,
          borderColor: "var(--card, #fff)",
          borderWidth: 2,
        },
        label: {
          show: false,
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 12,
            fontWeight: "bold",
          },
        },
        data: [
          { value: 214, name: "Cardiology", itemStyle: { color: "#00cfe8" } },
          { value: 150, name: "Dental", itemStyle: { color: "#7367f0" } },
          { value: 121, name: "Neurology", itemStyle: { color: "#2e37a4" } },
        ],
      },
    ],
  };

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col justify-between h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Top 3 Departments
        </h5>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs rounded-xs border-slate-200 dark:border-slate-700 shadow-xs flex items-center gap-1"
            >
              {period} <ChevronDown className="w-3 h-3 text-slate-400" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-28 rounded-xs">
            <DropdownMenuItem onClick={() => setPeriod("Weekly")} className="text-xs cursor-pointer">
              Weekly
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPeriod("Monthly")} className="text-xs cursor-pointer">
              Monthly
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPeriod("Yearly")} className="text-xs cursor-pointer">
              Yearly
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Donut Chart */}
      <div className="p-4 flex-1 flex flex-col justify-center">
        <div className="h-48 w-full">
          <ReactECharts
            option={chartOptions}
            style={{ height: "100%", width: "100%" }}
            opts={{ renderer: "svg" }}
          />
        </div>

        {/* Legend Summary */}
        <div className="flex items-center justify-center flex-wrap gap-4 pt-2 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00cfe8]" />
            <span className="font-bold text-slate-900 dark:text-slate-100">214</span>
            <span className="text-slate-500">Cardiology</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#7367f0]" />
            <span className="font-bold text-slate-900 dark:text-slate-100">150</span>
            <span className="text-slate-500">Dental</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#2e37a4]" />
            <span className="font-bold text-slate-900 dark:text-slate-100">121</span>
            <span className="text-slate-500">Neurology</span>
          </div>
        </div>
      </div>
    </div>
  );
};
