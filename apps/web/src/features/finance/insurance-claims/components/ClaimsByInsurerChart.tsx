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
import type { InsuranceClaim } from "../types/claim";

export interface ClaimsByInsurerChartProps {
  claims: InsuranceClaim[];
}

const INSURER_COLORS = ["#3550DC", "#0E9384", "#E2B93B", "#6366F1", "#EC4899"];

export const ClaimsByInsurerChart: React.FC<ClaimsByInsurerChartProps> = ({ claims }) => {
  const { totalClaims, seriesData } = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of claims) {
      const name = c.insurer || "Other";
      counts.set(name, (counts.get(name) || 0) + 1);
    }
    const entries = Array.from(counts.entries());
    return {
      totalClaims: claims.length,
      seriesData:
        entries.length > 0
          ? entries.map(([name, value], idx) => ({
              value,
              name,
              itemStyle: { color: INSURER_COLORS[idx % INSURER_COLORS.length] },
            }))
          : [{ value: 0, name: "No Claims", itemStyle: { color: "#cbd5e1" } }],
    };
  }, [claims]);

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
            formatter: () => `{val|${totalClaims}}\n{label|Total Claims}`,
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
          data: seriesData,
        },
      ],
    }),
    [totalClaims, seriesData]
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
