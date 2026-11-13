/**
 * @file LeaveStatCards.tsx
 * @description 4 KPI Metric Overview Cards for Leaves module matching leaves.html.
 *
 * Implements:
 * - Total Present card with UserCheck icon and +10.6% change
 * - Planned Leaves card with UserX icon and +8.95% change
 * - Unplanned Leaves card with UserMinus icon and +3.78% change
 * - Pending Requests card with Clock icon and +7.65% change
 * - Background watermark image assets (attendance-bg-01 to 04)
 *
 * @module features/hrm/leaves/components/LeaveStatCards
 */

import React from "react";
import { UserCheck, UserX, UserMinus, Clock, ArrowUpRight } from "lucide-react";
import { LEAVE_METRICS } from "../data/mock-leaves";

export const LeaveStatCards: React.FC = () => {
  const getIcon = (name: string) => {
    switch (name) {
      case "user-check":
        return <UserCheck className="w-5 h-5" />;
      case "user-x":
        return <UserX className="w-5 h-5" />;
      case "user-minus":
        return <UserMinus className="w-5 h-5" />;
      case "clock":
        return <Clock className="w-5 h-5" />;
      default:
        return <UserCheck className="w-5 h-5" />;
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {LEAVE_METRICS.map((metric, idx) => (
        <div
          key={idx}
          className="relative overflow-hidden rounded-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs"
        >
          <div className="flex items-center justify-between relative z-10">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                {metric.title}
              </p>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-slate-900 dark:text-white leading-none">
                  {metric.value}
                </span>
                <span className="inline-flex items-center text-[11px] font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded-sm">
                  {metric.changePercent}
                  <ArrowUpRight className="w-3 h-3 ml-0.5" />
                </span>
              </div>
            </div>

            <div
              className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 ${metric.iconBgClass} ${metric.iconBorderClass} ${metric.iconTextClass}`}
            >
              {getIcon(metric.iconName)}
            </div>
          </div>

          {/* Watermark Background Graphic */}
          <img
            src={metric.bgImage}
            alt=""
            className="absolute bottom-0 right-0 w-24 h-auto pointer-events-none opacity-40 dark:opacity-20 select-none z-0"
          />
        </div>
      ))}
    </div>
  );
};
