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
import type { InsuranceClaim } from "../types/claim";

export interface ClaimsTrendChartProps {
  claims: InsuranceClaim[];
}

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const ClaimsTrendChart: React.FC<ClaimsTrendChartProps> = ({ claims }) => {
  const { categories, approvedSeries, rejectedSeries } = useMemo(() => {
    const now = new Date();
    const buckets: Array<{ key: string; label: string; approved: number; rejected: number }> = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      buckets.push({ key, label: MONTH_LABELS[d.getMonth()], approved: 0, rejected: 0 });
    }
    const map = new Map(buckets.map((b) => [b.key, b]));

    for (const claim of claims) {
      const parsed = Date.parse(claim.submittedOn);
      const d = Number.isNaN(parsed) ? now : new Date(parsed);
      const bucket = map.get(`${d.getFullYear()}-${d.getMonth()}`);
      if (!bucket) continue;
      if (claim.status === "Rejected") {
        bucket.rejected += 1;
      } else {
        bucket.approved += 1;
      }
    }

    return {
      categories: buckets.map((b) => b.label),
      approvedSeries: buckets.map((b) => b.approved),
      rejectedSeries: buckets.map((b) => b.rejected),
    };
  }, [claims]);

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
        data: categories,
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
        minInterval: 1,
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
          name: "Submitted / Approved",
          type: "bar",
          data: approvedSeries,
          barWidth: 16,
          itemStyle: {
            color: "#0E9384",
            borderRadius: [4, 4, 0, 0],
          },
        },
        {
          name: "Rejected",
          type: "bar",
          data: rejectedSeries,
          barWidth: 16,
          itemStyle: {
            color: "#E70D0D",
            borderRadius: [4, 4, 0, 0],
          },
        },
      ],
    }),
    [categories, approvedSeries, rejectedSeries]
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
