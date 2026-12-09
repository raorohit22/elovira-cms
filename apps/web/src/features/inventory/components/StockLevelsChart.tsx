/**
 * @file StockLevelsChart.tsx
 * @description Enterprise Apache ECharts bar chart for Stock Levels by Category aggregated from live PostgreSQL pharmacy stock.
 *
 * @module features/inventory/components/StockLevelsChart
 */

import React, { useMemo } from "react";
import ReactECharts from "echarts-for-react";
import { usePharmacyInventory } from "@/lib/hooks/use-pharmacy";

export const StockLevelsChart: React.FC = () => {
  const { data: items = [] } = usePharmacyInventory();

  const { categories, available, reorder } = useMemo(() => {
    const groups = new Map<string, { avail: number; reorder: number }>();
    for (const item of items) {
      const cat = item.category || "General";
      const cur = groups.get(cat) ?? { avail: 0, reorder: 0 };
      cur.avail += Number(item.stock || 0);
      cur.reorder += Number(item.reorderLevel || 0);
      groups.set(cat, cur);
    }
    const keys = Array.from(groups.keys());
    return {
      categories: keys,
      available: keys.map((k) => groups.get(k)?.avail ?? 0),
      reorder: keys.map((k) => groups.get(k)?.reorder ?? 0),
    };
  }, [items]);

  const chartOptions = {
    tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
    legend: {
      top: 0,
      right: 10,
      icon: "circle",
      itemWidth: 10,
      itemHeight: 10,
      textStyle: { color: "var(--color-muted-foreground)", fontSize: 12 },
      data: ["Available Qty", "Reorder Level"],
    },
    grid: { top: 40, right: 15, bottom: 25, left: 15, containLabel: true },
    xAxis: {
      type: "category",
      data: categories,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: "var(--color-muted-foreground)", fontSize: 12, margin: 12 },
    },
    yAxis: {
      type: "value",
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: "var(--color-border)", type: "dashed" } },
      axisLabel: { color: "var(--color-muted-foreground)", fontSize: 12 },
    },
    series: [
      {
        name: "Available Qty",
        type: "bar",
        data: available,
        barWidth: 18,
        itemStyle: { color: "#3550DC", borderRadius: [4, 4, 0, 0] },
      },
      {
        name: "Reorder Level",
        type: "bar",
        data: reorder,
        barWidth: 18,
        itemStyle: { color: "#E70D0D", borderRadius: [4, 4, 0, 0] },
      },
    ],
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
      <div className="pb-3 border-b border-slate-100 dark:border-slate-800 mb-2">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Stock Levels by Category
        </h2>
      </div>
      <div className="w-full h-[280px]">
        <ReactECharts option={chartOptions} style={{ height: "100%", width: "100%" }} opts={{ renderer: "canvas" }} />
      </div>
    </div>
  );
};
