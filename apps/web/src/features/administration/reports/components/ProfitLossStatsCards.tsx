/**
 * @file ProfitLossStatsCards.tsx
 * @description 4 Summary KPI Cards for Profit & Loss Report matching profit-and-loss.html.
 *
 * Implements:
 * - Total Income ($125,150), Total Expenses ($91,800), Net Profit ($91,800), Profit Margin (26.6%)
 * - Circular icon badges (primary, success, warning, danger)
 * - Bottom highlight container showing trend percentage from last month
 * - Standardized design tokens: rounded-xs, shadow-xs, border-slate-200
 *
 * @module features/administration/reports/components/ProfitLossStatsCards
 */

import React from "react";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Percent,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import type { ProfitLossKPICardData } from "../types/profit-loss";

export interface ProfitLossStatsCardsProps {
  stats: ProfitLossKPICardData[];
}

export const ProfitLossStatsCards: React.FC<ProfitLossStatsCardsProps> = ({
  stats,
}) => {
  const getIcon = (scheme: string) => {
    switch (scheme) {
      case "primary":
        return <TrendingUp className="w-5 h-5 text-white" />;
      case "success":
        return <TrendingDown className="w-5 h-5 text-white" />;
      case "warning":
        return <DollarSign className="w-5 h-5 text-white" />;
      case "danger":
        return <Percent className="w-5 h-5 text-white stroke-[2.5]" />;
      default:
        return <DollarSign className="w-5 h-5 text-white" />;
    }
  };

  const getBadgeBg = (scheme: string) => {
    switch (scheme) {
      case "primary":
        return "bg-primary border border-primary/20 shadow-xs";
      case "success":
        return "bg-emerald-600 border border-emerald-700/20 shadow-xs";
      case "warning":
        return "bg-amber-500 border border-amber-600/20 shadow-xs";
      case "danger":
        return "bg-rose-500 border border-rose-600/20 shadow-xs";
      default:
        return "bg-primary border border-primary/20 shadow-xs";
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
            {/* Top row: Label, Amount and Circular Icon Badge */}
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
                className={`w-11 h-11 rounded-full ${getBadgeBg(
                  item.colorScheme
                )} flex items-center justify-center flex-shrink-0`}
              >
                {getIcon(item.colorScheme)}
              </div>
            </div>

            {/* Bottom Highlighted Container for Trend Indicator */}
            <div className="p-2 rounded-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-center">
              <p className="mb-0 text-xs text-slate-600 dark:text-slate-400 flex items-center justify-center">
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
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};
