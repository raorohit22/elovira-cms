/**
 * Executive KPI Progress Card Presentation Component
 *
 * Displays a summary metric, bounded linear progress bar, and semantic trend indicator.
 *
 * @module components/common/MetricProgressCard
 */

import React from "react";
import { Card, CardContent, Progress, cn } from "@elovira/ui";

export interface MetricProgressCardProps {
  /** Metric title */
  title: string;
  /** Main value / amount formatted */
  value: string | number;
  /** Progress percentage between 0 and 100 */
  progress: number;
  /** CSS color token or hex value for the progress bar fill */
  progressColor?: string;
  /** Trend indicator text e.g. "+32.40%" or "-4.40%" */
  trendText?: string;
  /** Trend nature determining semantic status coloring */
  trendType?: "positive" | "negative" | "neutral";
  /** Subtext after trend e.g. "from last month" */
  trendSubtext?: string;
  /** Optional container class name */
  className?: string;
}

const TREND_CLASSES: Record<
  NonNullable<MetricProgressCardProps["trendType"]>,
  string
> = {
  positive: "text-success",
  negative: "text-danger",
  neutral: "text-muted-foreground",
};

/**
 * Reusable metric card built with shared `@elovira/ui` Card & Progress primitives.
 */
export const MetricProgressCard: React.FC<MetricProgressCardProps> = ({
  title,
  value,
  progress,
  progressColor,
  trendText,
  trendType = "positive",
  trendSubtext = "from last month",
  className,
}) => {
  const clamped = Math.min(Math.max(progress, 0), 100);

  return (
    <Card className={cn("justify-between rounded-sm py-0 shadow-xs", className)}>
      <CardContent className="flex h-full flex-col justify-between gap-2 p-[var(--density-card-p,0.875rem)]">
        <div className="flex items-baseline justify-between gap-2">
          <div className="min-w-0">
            <p className="mb-0.5 text-[12px] font-medium text-muted-foreground truncate">
              {title}
            </p>
            <h4 className="text-[20px] leading-tight font-bold text-foreground">{value}</h4>
          </div>
          {trendText && (
            <span className={cn("shrink-0 text-xs font-semibold", TREND_CLASSES[trendType])}>
              {trendText}
            </span>
          )}
        </div>
        <div>
          <Progress
            value={clamped}
            className="mb-1.5 h-[4px] bg-muted"
            style={
              progressColor
                ? ({ "--primary": progressColor } as React.CSSProperties)
                : undefined
            }
          />
          {trendText && (
            <p className={cn("m-0 text-[13px] font-medium", TREND_CLASSES[trendType])}>
              ~ {trendText}{" "}
              <span className="font-normal text-muted-foreground">
                {trendSubtext}
              </span>
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
