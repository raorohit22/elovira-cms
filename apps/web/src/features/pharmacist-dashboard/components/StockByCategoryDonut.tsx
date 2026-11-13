/**
 * @file StockByCategoryDonut.tsx
 * @description Pharmacist Dashboard stock breakdown donut chart matching pharmacist-dashboard.html lines 491-502 and pharmacy-stock-category.
 *
 * @module features/pharmacist-dashboard/components/StockByCategoryDonut
 */

import React from "react";
import ReactECharts from "echarts-for-react";
import { useLayoutStore } from "@/store/layout";

export const StockByCategoryDonut: React.FC = () => {
  const { themeMode } = useLayoutStore();
  const isDark = themeMode === "dark";

  const option = {
    tooltip: { trigger: "item", formatter: "{b}: {c}% ({d}%)" },
    legend: {
      bottom: "0%",
      left: "center",
      textStyle: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 11 },
    },
    series: [
      {
        name: "Stock by Category",
        type: "pie",
        radius: ["55%", "80%"],
        center: ["50%", "45%"],
        avoidLabelOverlap: false,
        label: {
          show: true,
          position: "center",
          formatter: "{total|1,248}\n{label|Total Stock}",
          rich: {
            total: {
              fontSize: 20,
              fontWeight: "bold",
              color: isDark ? "#f8fafc" : "#0f172a",
              lineHeight: 26,
            },
            label: {
              fontSize: 11,
              color: isDark ? "#94a3b8" : "#64748b",
            },
          },
        },
        data: [
          { value: 38, name: "Tablets", itemStyle: { color: "#3550DC" } },
          { value: 24, name: "Capsules", itemStyle: { color: "#0E9384" } },
          { value: 16, name: "Syrups", itemStyle: { color: "#E2B93B" } },
          { value: 14, name: "Injectables", itemStyle: { color: "#DD2590" } },
          { value: 8, name: "Others", itemStyle: { color: "#9CA3AF" } },
        ],
      },
    ],
  };

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-0">
          Stock by Category
        </h5>
      </div>

      <div className="p-4 flex-1">
        <div className="h-[280px] w-full">
          <ReactECharts option={option} style={{ height: "100%", width: "100%" }} />
        </div>
      </div>
    </div>
  );
};
