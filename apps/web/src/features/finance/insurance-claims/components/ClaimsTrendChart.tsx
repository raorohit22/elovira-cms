/**
 * @file ClaimsTrendChart.tsx
 * @description Enterprise Apache ECharts bar chart for 6-month Claims Trend.
 *
 * Implements:
 * - Approved vs. Rejected comparative grouped bar chart matching chart-data.js
 * - Six-month timeline categories: Dec, Jan, Feb, Mar, Apr, May
 * - Canonical colors: Approved (#0E9384), Rejected (#E70D0D)
 * - Custom header legend with visual status indicator dots
 * - Design tokens: rounded-xs, shadow-xs, and border-slate-200
 *
 * @module features/finance/insurance-claims/components/ClaimsTrendChart
 */

import React, { useMemo } from "react";
import ReactECharts from "echarts-for-react";

export const ClaimsTrendChart: React.FC = () => {
  const chartOptions = useMemo(
    () => ({
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "shadow" },
        backgroundColor: "rgba(15, 23, 42, 0.9)",
        borderColor: "rgba(15, 23, 42, 0.9)",
        textStyle: { color: "#ffffff", fontSize: 12 },
        borderRadius: 4,
        padding: [8, 12],
      },
      legend: {
        show: false,
      },
      grid: {
        top: 20,
        right: 15,
        bottom: 25,
        left: 10,
        containLabel: true,
      },
      xAxis: {
        type: "category",
        data: ["Dec", "Jan", "Feb", "Mar", "Apr", "May"],
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: "var(--color-muted-foreground, #64748b)",
          fontSize: 12,
          margin: 10,
        },
      },
      yAxis: {
        type: "value",
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: {
          lineStyle: {
            color: "var(--color-border, #e2e8f0)",
            type: "dashed",
          },
        },
        axisLabel: {
          color: "var(--color-muted-foreground, #64748b)",
          fontSize: 12,
        },
      },
      series: [
        {
          name: "Approved",
          type: "bar",
          data: [12, 15, 11, 18, 21, 19],
          barWidth: 16,
          itemStyle: {
            color: "#0E9384",
            borderRadius: [4, 4, 0, 0],
          },
        },
        {
          name: "Rejected",
          type: "bar",
          data: [2, 1, 3, 1, 2, 1],
          barWidth: 16,
          itemStyle: {
            color: "#E70D0D",
            borderRadius: [4, 4, 0, 0],
          },
        },
      ],
    }),
    []
  );

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs h-full flex flex-col justify-between">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-2">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Claims Trend (Last 6 Months)
        </h2>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0E9384]" />
            Approved
          </span>
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
            <span className="w-2.5 h-2.5 rounded-full bg-[#E70D0D]" />
            Rejected
          </span>
        </div>
      </div>
      <div className="w-full h-[280px]">
        <ReactECharts
          option={chartOptions}
          style={{ height: "100%", width: "100%" }}
          opts={{ renderer: "canvas" }}
        />
      </div>
    </div>
  );
};
