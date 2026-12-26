/**
 * Clinical KPI Summary Card Component with Embedded Sparkline
 *
 * Renders an executive KPI metric widget on the Admin Dashboard:
 * - Icon container with customizable background badge styling.
 * - Percentage trend badge (`+32.4%`, `-4.4%`) with positive/negative color variants.
 * - KPI title and large numerical value.
 * - Embedded SVG sparkline chart powered by Apache ECharts (supporting rounded bars, flat bars, or smooth line areas).
 *
 * @module components/dashboard/StatSummaryCard
 */

import type { ReactNode } from "react";
import { cn } from "@elovira/ui";
import ReactECharts from "echarts-for-react";

type SparklineBarSeries = {
  data: number[];
  type: "bar";
  barWidth: number;
  itemStyle: {
    color: string;
    borderRadius: [number, number, number, number];
  };
};

type SparklineLineSeries = {
  data: number[];
  type: "line";
  smooth: boolean;
  symbol: "none";
  lineStyle: {
    color: string;
    width: number;
  };
  areaStyle: {
    color: {
      type: "linear";
      x: number;
      y: number;
      x2: number;
      y2: number;
      colorStops: Array<{ offset: number; color: string }>;
    };
  };
};

function buildSparklineSeries(
  chartType: NonNullable<StatSummaryCardProps["chartType"]>,
  chartData: number[],
  chartColor: string
): SparklineBarSeries | SparklineLineSeries {
  if (chartType === "line") {
    return {
      data: chartData,
      type: "line",
      smooth: true,
      symbol: "none",
      lineStyle: { color: chartColor, width: 2 },
      areaStyle: {
        color: {
          type: "linear",
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: `${chartColor}40` },
            { offset: 1, color: `${chartColor}00` },
          ],
        },
      },
    };
  }

  return {
    data: chartData,
    type: "bar",
    barWidth: chartType === "bar-flat" ? 8 : 6,
    itemStyle: {
      color: chartColor,
      borderRadius: chartType === "bar-flat" ? [0, 0, 0, 0] : [10, 10, 10, 10],
    },
  };
}

export interface StatSummaryCardProps {
  title: string;
  value: string;
  icon: ReactNode;
  iconBgClass?: string;
  trendValue: string;
  trendType: "up" | "down";
  trendText: string;
  bgImage?: string;
  chartColor?: string;
  chartData?: number[];
  chartType?: "bar-rounded" | "bar-flat" | "line";
  className?: string;
}

export function StatSummaryCard({
  title,
  value,
  icon,
  iconBgClass = "bg-primary text-primary-foreground",
  trendValue,
  trendType,
  trendText,
  bgImage,
  chartColor = "#2563EB",
  chartData = [20, 40, 20, 60, 30, 50, 40],
  chartType = "bar-rounded",
  className,
}: StatSummaryCardProps) {
  const seriesConfig = buildSparklineSeries(chartType, chartData, chartColor);

  const chartOptions = {
    grid: { left: 0, right: 0, top: 2, bottom: 2 },
    xAxis: { 
      type: "category", 
      show: false, 
      boundaryGap: chartType === "line" ? false : true 
    },
    yAxis: { 
      type: "value", 
      show: false, 
      min: chartType === "line" ? "dataMin" : 0 
    },
    series: [seriesConfig],
    tooltip: {
      show: false,
    },
  };

  return (
    <div
      data-icon-trigger="true"
      className={cn("relative border border-[var(--color-border)] bg-[var(--color-card)] rounded-sm shadow-xs overflow-hidden flex flex-col", className)}
    >
      {/* Background SVG if provided */}
      {bgImage && (
        <img
          src={bgImage}
          alt=""
          className="absolute start-0 top-0 pointer-events-none"
        />
      )}

      <div className="p-[var(--density-card-p,0.75rem)] relative z-10 space-y-1.5">
        {/* Top Row: Icon and Trend */}
        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full shrink-0",
              iconBgClass
            )}
          >
            {icon}
          </span>
          <div className="text-right">
            <span
              className={cn(
                "mb-0.5 inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-semibold",
                trendType === "up"
                  ? "bg-success text-white"
                  : "bg-danger text-white"
              )}
            >
              {trendValue}
            </span>
            <p className="text-[11px] text-[var(--color-muted-foreground)] m-0 leading-none">
              {trendText}
            </p>
          </div>
        </div>

        {/* Bottom Row: Title/Value and Chart */}
        <div className="flex items-end justify-between gap-2">
          <div className="min-w-0">
            <p className="mb-0.5 text-[12px] font-medium text-[var(--color-muted-foreground)] truncate">
              {title}
            </p>
            <h3 className="m-0 text-[22px] leading-tight font-bold text-[var(--color-foreground)] tracking-tight">
              {value}
            </h3>
          </div>

          {/* Sparkline EChart */}
          <div className="w-[76px] h-[38px] shrink-0">
            <ReactECharts
              option={chartOptions}
              style={{ height: "100%", width: "100%" }}
              opts={{ renderer: "svg" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
