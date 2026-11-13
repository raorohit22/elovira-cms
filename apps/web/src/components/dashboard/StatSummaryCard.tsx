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
import { cn } from "@/lib/utils";
import ReactECharts from "echarts-for-react";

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
  iconBgClass = "bg-primary text-white",
  trendValue,
  trendType,
  trendText,
  bgImage,
  chartColor = "#2E37A4",
  chartData = [20, 40, 20, 60, 30, 50, 40],
  chartType = "bar-rounded",
  className,
}: StatSummaryCardProps) {
  
  let seriesConfig: any = {
    data: chartData,
    type: "bar",
    barWidth: 6,
    itemStyle: {
      color: chartColor,
      borderRadius: [10, 10, 10, 10],
    },
  };

  if (chartType === "bar-flat") {
    seriesConfig = {
      data: chartData,
      type: "bar",
      barWidth: 8,
      itemStyle: {
        color: chartColor,
        borderRadius: [0, 0, 0, 0],
      },
    };
  } else if (chartType === "line") {
    seriesConfig = {
      data: chartData,
      type: "line",
      smooth: true,
      symbol: "none",
      lineStyle: {
        color: chartColor,
        width: 2,
      },
      areaStyle: {
        color: {
          type: "linear",
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: `${chartColor}40` }, // 25% opacity
            { offset: 1, color: `${chartColor}00` }, // 0% opacity
          ],
        },
      },
    };
  }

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
                "inline-flex items-center rounded px-2 py-1 text-[12px] font-semibold mb-1.5",
                trendType === "up"
                  ? "bg-[#27ae60] text-white" 
                  : "bg-[#ef1e1e] text-white" 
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
