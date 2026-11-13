/**
 * Executive KPI Progress Card Presentation Component
 *
 * Standardized metric KPI card:
 * - Headline title and prominent numerical value.
 * - Horizontal slim progress bar (clamped 0 - 100%) with custom hex/token color.
 * - Percentage trend pill (`~ +32.4% from last month`) with positive/negative coloring.
 *
 * @module components/common/MetricProgressCard
 */

import React from "react";
import { cn } from "@/lib/utils";

export interface MetricProgressCardProps {
  /** Metric title */
  title: string;
  /** Main value / amount formatted */
  value: string | number;
  /** Progress percentage between 0 and 100 */
  progress: number;
  /** Hex or Tailwind color for the progress bar */
  progressColor?: string;
  /** Trend indicator text e.g. "+32.40%" or "-4.40%" */
  trendText?: string;
  /** Trend nature determining green / red text coloring */
  trendType?: "positive" | "negative" | "neutral";
  /** Subtext after trend e.g. "from last month" */
  trendSubtext?: string;
  /** Optional container class name */
  className?: string;
}

/**
 * MetricProgressCard Component
 *
 * Enterprise reusable metric card featured across Invoices, Dashboard, and Analytics.
 * Displays value, 5px progress bar with customizable brand color, and trend indicators.
 */
export const MetricProgressCard: React.FC<MetricProgressCardProps> = ({
  title,
  value,
  progress,
  progressColor = "#3b82f6",
  trendText,
  trendType = "positive",
  trendSubtext = "from last month",
  className,
}) => {
  const trendColorClass = {
    positive: "text-[#10b981]",
    negative: "text-[#ef4444]",
    neutral: "text-slate-500",
  }[trendType];

  return (
    <div
      className={cn(
        "bg-white dark:bg-slate-900 rounded-sm p-6 shadow-xs flex flex-col justify-between border border-slate-100 dark:border-slate-800",
        className
      )}
    >
      <div>
        <p className="text-slate-500 dark:text-slate-400 text-[14px] font-medium mb-1">
          {title}
        </p>
        <h4 className="text-[24px] font-bold text-slate-900 dark:text-white mb-6">
          {value}
        </h4>
      </div>
      <div>
        {/* 5px rounded progress bar container */}
        <div className="w-full bg-slate-100 dark:bg-slate-800 h-[5px] rounded-full mb-2">
          <div
            className="h-[5px] rounded-full transition-all duration-300"
            style={{
              width: `${Math.min(Math.max(progress, 0), 100)}%`,
              backgroundColor: progressColor,
            }}
          />
        </div>
        {trendText && (
          <p className={cn("text-[13px] font-medium m-0", trendColorClass)}>
            ~ {trendText}{" "}
            <span className="text-slate-400 dark:text-slate-500 font-normal">
              {trendSubtext}
            </span>
          </p>
        )}
      </div>
    </div>
  );
};
