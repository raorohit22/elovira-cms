/**
 * @file ExpenseReportStatsCards.tsx
 * @description 4 Summary KPI Cards for Expense Report with decorative SVG backgrounds matching expense-report.html.
 *
 * Implements:
 * - Total Expenses ($13,500), Doctor Payouts ($4,500), Staff Salaries ($3,200), Utilities & Rent ($2,000)
 * - Corner decorative vector background images (widget-bg-05.svg to widget-bg-08.svg)
 * - Trend comparison indicators against last month
 * - Standardized design tokens: rounded-xs, shadow-xs, border-slate-200
 *
 * @module features/administration/reports/components/ExpenseReportStatsCards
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
import type { ExpenseReportKPICardData } from "../types/expense-report";

export interface ExpenseReportStatsCardsProps {
  stats: ExpenseReportKPICardData[];
}

export const ExpenseReportStatsCards: React.FC<ExpenseReportStatsCardsProps> = ({
  stats,
}) => {
  const getIcon = (scheme: string) => {
    switch (scheme) {
      case "primary":
        return <DollarSign className="w-4 h-4 text-primary" />;
      case "success":
        return <Stethoscope className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
      case "warning":
        return <Pill className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      case "danger":
        return <FlaskConical className="w-4 h-4 text-rose-600 dark:text-rose-400" />;
      default:
        return <DollarSign className="w-4 h-4 text-primary" />;
    }
  };

  const getBadgeStyle = (scheme: string) => {
    switch (scheme) {
      case "primary":
        return "bg-primary/10 border border-primary/20 text-primary";
      case "success":
        return "bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400";
      case "warning":
        return "bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400";
      case "danger":
        return "bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400";
      default:
        return "bg-primary/10 border border-primary/20 text-primary";
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((item, index) => {
        return (
          <div
            key={index}
            className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs relative overflow-hidden flex flex-col justify-between"
          >
            {/* Corner Decorative Vector Background */}
            <img
              src={item.bgImage}
              alt=""
              className="absolute top-0 left-0 w-28 h-28 object-contain pointer-events-none opacity-80 dark:opacity-20 z-0"
            />

            <div className="relative z-10 flex items-end justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate mb-1">
                  {item.title}
                </p>
                <h6 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                  {item.amount}
                </h6>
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

              {/* Right Icon Badge */}
              <div
                className={`w-9 h-9 rounded-sm ${getBadgeStyle(
                  item.colorScheme
                )} flex items-center justify-center flex-shrink-0`}
              >
                {getIcon(item.colorScheme)}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
