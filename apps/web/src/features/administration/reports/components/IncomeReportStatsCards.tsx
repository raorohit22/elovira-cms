/**
 * @file IncomeReportStatsCards.tsx
 * @description 4 KPI Summary cards for Income Report matching income-report.html.
 *
 * Implements:
 * - Total Clinic Income ($18,750), Doctor Fees ($7,000), Medicine Sales ($6,250), Lab Revenue ($5,500)
 * - Color-coded progress bars and percentage trend comparison against last month
 * - Consistent design tokens: rounded-xs, shadow-xs, border-slate-200
 *
 * @module features/administration/reports/components/IncomeReportStatsCards
 */

import React from "react";
import {
  DollarSign,
  Stethoscope,
  Pill,
  FlaskConical,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import type { IncomeReportKPICardData } from "../types/income-report";

export interface IncomeReportStatsCardsProps {
  stats: IncomeReportKPICardData[];
}

export const IncomeReportStatsCards: React.FC<IncomeReportStatsCardsProps> = ({
  stats,
}) => {
  const getIcon = (scheme: string) => {
    switch (scheme) {
      case "primary":
        return <DollarSign className="w-5 h-5 text-primary" />;
      case "success":
        return <Stethoscope className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />;
      case "warning":
        return <Pill className="w-5 h-5 text-amber-600 dark:text-amber-400" />;
      case "danger":
        return <FlaskConical className="w-5 h-5 text-rose-600 dark:text-rose-400" />;
      default:
        return <DollarSign className="w-5 h-5 text-primary" />;
    }
  };

  const getBadgeStyle = (scheme: string) => {
    switch (scheme) {
      case "primary":
        return "bg-primary/10";
      case "success":
        return "bg-emerald-500/10";
      case "warning":
        return "bg-amber-500/10";
      case "danger":
        return "bg-rose-500/10";
      default:
        return "bg-primary/10";
    }
  };

  const getProgressBarColor = (scheme: string) => {
    switch (scheme) {
      case "primary":
        return "bg-primary";
      case "success":
        return "bg-emerald-500";
      case "warning":
        return "bg-amber-500";
      case "danger":
        return "bg-rose-500";
      default:
        return "bg-primary";
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((item, index) => {
        return (
          <div
            key={index}
            className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex flex-col justify-between"
          >
            {/* Top row: Label, Amount and Icon */}
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate mb-1">
                  {item.title}
                </p>
                <h6 className="text-xl font-bold text-slate-900 dark:text-white">
                  {item.amount}
                </h6>
              </div>
              <div
                className={`w-11 h-11 rounded-full ${getBadgeStyle(
                  item.colorScheme
                )} flex items-center justify-center flex-shrink-0`}
              >
                {getIcon(item.colorScheme)}
              </div>
            </div>

            {/* Middle: Progress Bar */}
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden mb-2">
              <div
                className={`h-full ${getProgressBarColor(item.colorScheme)}`}
                style={{ width: `${item.progress}%` }}
              />
            </div>

            {/* Bottom: Trend Indicator */}
            <div className="flex items-center text-xs">
              {item.isPositive ? (
                <span className="flex items-center font-medium text-emerald-600 dark:text-emerald-400 mr-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
                  {item.trendPercentage}
                </span>
              ) : (
                <span className="flex items-center font-medium text-rose-600 dark:text-rose-400 mr-1.5">
                  <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
                  {item.trendPercentage}
                </span>
              )}
              <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                from last month
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
