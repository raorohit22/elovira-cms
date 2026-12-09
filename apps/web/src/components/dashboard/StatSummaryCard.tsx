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
  chartColor = "#2E37A4",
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
    <div className={cn("relative border border-[var(--color-border)] bg-[var(--color-card)] rounded-sm shadow-xs overflow-hidden flex flex-col", className)}>
      {/* Background SVG if provided */}
      {bgImage && (
        <img
          src={bgImage}
          alt=""
          className="absolute start-0 top-0 pointer-events-none"
        />
      )}

      <div className="p-2 relative z-10">
        {/* Top Row: Icon and Trend */}
        <div className="flex items-start justify-between mb-0">
          <span
            className={cn(
              "flex h-[40px] w-[40px] items-center justify-center rounded-full flex-shrink-0",
              iconBgClass
            )}
          >
            {icon}
          </span>
          <div className="text-right">
            <span
              className={cn(
                "mb-1.5 inline-flex items-center rounded px-2 py-1 text-[12px] font-semibold",
                trendType === "up"
                  ? "bg-success text-white"
                  : "bg-danger text-white"
              )}
            >
              {trendValue}
            </span>
            <p className="text-[13px] text-[var(--color-muted-foreground)] m-0">
              {trendText}
            </p>
          </div>
        </div>

        {/* Bottom Row: Title/Value and Chart */}
        <div className="flex items-end justify-between">
          <div>
            <p className="mb-1 text-[15px] text-[var(--color-muted-foreground)]">
              {title}
            </p>
            <h3 className="m-0 text-[26px] font-bold text-[var(--color-foreground)] tracking-tight">
              {value}
            </h3>
          </div>

          {/* Sparkline EChart */}
          <div className="w-[85px] h-[45px] flex-shrink-0">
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
