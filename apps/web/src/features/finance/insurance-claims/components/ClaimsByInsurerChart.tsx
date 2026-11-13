/**
 * @file ClaimsByInsurerChart.tsx
 * @description Enterprise Apache ECharts donut chart for Claims by Insurer breakdown.
 *
 * Implements:
 * - Insurer market share donut chart matching chart-data.js
 * - Segment colors: BlueShield Health (#3550DC), MediCare Plus (#0E9384), SecureLife Insurance (#E2B93B)
 * - Donut cutout with centered Total Claims aggregation (168)
 * - Bottom legend with responsive labels
 * - Design tokens: rounded-xs, shadow-xs, and border-slate-200
 *
 * @module features/finance/insurance-claims/components/ClaimsByInsurerChart
 */

import React, { useMemo } from "react";
import ReactECharts from "echarts-for-react";

export const ClaimsByInsurerChart: React.FC = () => {
  const chartOptions = useMemo(
    () => ({
      tooltip: {
        trigger: "item",
        formatter: "{b}: <b>{c}</b> ({d}%)",
        backgroundColor: "rgba(15, 23, 42, 0.9)",
        borderColor: "rgba(15, 23, 42, 0.9)",
        textStyle: { color: "#ffffff", fontSize: 12 },
        borderRadius: 4,
        padding: [8, 12],
      },
      legend: {
        orient: "horizontal",
        bottom: 0,
        left: "center",
        icon: "circle",
        itemWidth: 10,
        itemHeight: 10,
        textStyle: {
          color: "var(--color-muted-foreground, #64748b)",
          fontSize: 12,
        },
      },
      series: [
        {
          name: "Claims by Insurer",
          type: "pie",
          radius: ["55%", "75%"],
          center: ["50%", "45%"],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 4,
            borderColor: "var(--color-card, #ffffff)",
            borderWidth: 2,
          },
          label: {
            show: true,
            position: "center",
            formatter: () => "{val|168}\n{label|Total Claims}",
            rich: {
              val: {
                fontSize: 22,
                fontWeight: "bold",
                color: "var(--color-foreground, #0f172a)",
                lineHeight: 28,
              },
              label: {
                fontSize: 11,
                color: "var(--color-muted-foreground, #64748b)",
                lineHeight: 16,
              },
            },
          },
          labelLine: { show: false },
          data: [
            {
              value: 68,
              name: "BlueShield Health",
              itemStyle: { color: "#3550DC" },
            },
            {
              value: 54,
              name: "MediCare Plus",
              itemStyle: { color: "#0E9384" },
            },
            {
              value: 46,
              name: "SecureLife Insurance",
              itemStyle: { color: "#E2B93B" },
            },
          ],
        },
      ],
    }),
    []
  );

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs h-full flex flex-col justify-between">
      <div className="pb-3 border-b border-slate-100 dark:border-slate-800 mb-2">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Claims by Insurer
        </h2>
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
