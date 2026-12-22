/**
 * @file AppointmentReportStatsCards.tsx
 * @description Summary KPI cards for Appointment Report matching lines 1265-1346 in appointment-report.html.
 *
 * Implements:
 * - 4 summary KPI metric cards: Total Appointments, Completed, Cancelled, Rescheduled
 * - Percentage growth indicators (+10%, +11.5%, +8.43%, +6.58%)
 * - Authentic mini bar sparkline charts (#s-col-11 to #s-col-14) with vertical gradients
 * - Standardized design tokens: rounded-xs cards, shadow-xs, border-slate-200
 *
 * @module features/administration/reports/components/AppointmentReportStatsCards
 */

import React from "react";
import {
  CalendarClock,
  CalendarCheck,
  CalendarX,
  CalendarSync,
  ArrowUpRight,
} from "lucide-react";
import type { AppointmentReportKPICardData } from "../types/appointment-report";

export interface AppointmentReportStatsCardsProps {
  cards: AppointmentReportKPICardData[];
}

/**
 * Pure SVG Sparkline bar chart component rendering 5 gradient bars
 * replicating ApexCharts #s-col-11 through #s-col-14 with 0 latency.
 */
interface MiniSparklineProps {
  data: number[];
  baseColor: string;
  gradientId: string;
}

const MiniSparkline: React.FC<MiniSparklineProps> = ({
  data,
  baseColor,
  gradientId,
}) => {
  const width = 56;
  const height = 38;
  const barWidth = 7;
  const gap = 4;
  const maxValue = Math.max(...data, 100);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={0.8} />
          <stop offset="100%" stopColor={baseColor} stopOpacity={1} />
        </linearGradient>
      </defs>
      {data.map((value, idx) => {
        const barHeight = Math.max(6, (value / maxValue) * (height - 4));
        const x = idx * (barWidth + gap);
        const y = height - barHeight;

        return (
          <rect
            key={idx}
            x={x}
            y={y}
            width={barWidth}
            height={barHeight}
            rx={1.5}
            fill={`url(#${gradientId})`}
            className="transition-all duration-300 hover:opacity-80"
          />
        );
      })}
    </svg>
  );
};

export const AppointmentReportStatsCards: React.FC<AppointmentReportStatsCardsProps> = ({
  cards,
}) => {
  const getIcon = (scheme: string) => {
    switch (scheme) {
      case "primary":
        return <CalendarClock className="w-4 h-4 text-primary" />;
      case "success":
        return <CalendarCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
      case "warning":
        return <CalendarX className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      case "danger":
        return <CalendarSync className="w-4 h-4 text-rose-600 dark:text-rose-400" />;
      default:
        return <CalendarClock className="w-4 h-4 text-primary" />;
    }
  };

  const getIconWrapperClass = (scheme: string) => {
    switch (scheme) {
      case "primary":
        return "bg-primary/10 border-primary/20 text-primary";
      case "success":
        return "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-600";
      case "warning":
        return "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-600";
      case "danger":
        return "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-600";
      default:
        return "bg-primary/10 border-primary/20 text-primary";
    }
  };

  const getBaseColor = (scheme: string) => {
    switch (scheme) {
      case "primary":
        return "#2563EB";
      case "success":
        return "#27AE60";
      case "warning":
        return "#E2B93B";
      case "danger":
        return "#E84646";
      default:
        return "#2563EB";
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card, index) => {
        const gradientId = `spark-grad-${card.colorScheme}-${index}`;
        const baseColor = getBaseColor(card.colorScheme);

        return (
          <div
            key={card.title}
            className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
          >
            {/* Top row: Avatar icon + Trend Badge */}
            <div className="flex items-center justify-between mb-3">
              <span
                className={`w-8 h-8 rounded-xs border flex items-center justify-center shrink-0 ${getIconWrapperClass(
                  card.colorScheme
                )}`}
              >
                {getIcon(card.colorScheme)}
              </span>

              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-xs bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                {card.trendPercentage}
                <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>

            {/* Bottom row: Metrics label/value + Mini Sparkline */}
            <div className="flex items-end justify-between">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium truncate">
                  {card.title}
                </p>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight">
                  {card.value}
                </h3>
              </div>

              {/* Sparkline chart */}
              <div className="shrink-0 mb-0.5">
                <MiniSparkline
                  data={card.chartData}
                  baseColor={baseColor}
                  gradientId={gradientId}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
