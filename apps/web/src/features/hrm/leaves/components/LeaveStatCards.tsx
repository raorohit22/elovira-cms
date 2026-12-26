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
import { ArrowUpRight } from "lucide-react";
import { AnimatedIcon, type EloviraIconKey } from "@elovira/ui/icons";
import type { LeaveMetricItem, LeaveRequest } from "../types/leave";

export interface LeaveStatCardsProps {
  leaves?: LeaveRequest[];
  totalStaff?: number;
}

export const LeaveStatCards: React.FC<LeaveStatCardsProps> = ({ leaves = [], totalStaff = 0 }) => {
  const approvedCount = leaves.filter((l) => l.status === "Approved").length;
  const pendingCount = leaves.filter((l) => l.status === "Pending").length;
  const unplannedCount = leaves.filter(
    (l) => l.leaveType === "Sick Leave" || l.leaveType === "Emergency",
  ).length;
  const presentCount = Math.max(0, totalStaff - approvedCount);

  const metrics: LeaveMetricItem[] = [
    {
      title: "Total Present",
      value: presentCount,
      changePercent: "Live",
      isPositive: true,
      iconBgClass: "bg-primary/10",
      iconBorderClass: "border-primary/20",
      iconTextClass: "text-primary",
      bgImage: "",
      iconName: "user-check",
    },
    {
      title: "Planned Leaves",
      value: approvedCount,
      changePercent: `${leaves.length ? Math.round((approvedCount / leaves.length) * 100) : 0}%`,
      isPositive: true,
      iconBgClass: "bg-emerald-50 dark:bg-emerald-950/40",
      iconBorderClass: "border-emerald-200 dark:border-emerald-800",
      iconTextClass: "text-emerald-600",
      bgImage: "",
      iconName: "user-x",
    },
    {
      title: "Unplanned Leaves",
      value: unplannedCount,
      changePercent: `${leaves.length ? Math.round((unplannedCount / leaves.length) * 100) : 0}%`,
      isPositive: true,
      iconBgClass: "bg-amber-50 dark:bg-amber-950/40",
      iconBorderClass: "border-amber-200 dark:border-amber-800",
      iconTextClass: "text-amber-600",
      bgImage: "",
      iconName: "user-minus",
    },
    {
      title: "Pending Requests",
      value: pendingCount,
      changePercent: `${leaves.length ? Math.round((pendingCount / leaves.length) * 100) : 0}%`,
      isPositive: true,
      iconBgClass: "bg-rose-50 dark:bg-rose-950/40",
      iconBorderClass: "border-rose-200 dark:border-rose-800",
      iconTextClass: "text-rose-600",
      bgImage: "",
      iconName: "clock",
    },
  ];

  const getIconKey = (name: string): EloviraIconKey => {
    switch (name) {
      case "user-check":
        return "attendance";
      case "user-x":
        return "leaves";
      case "user-minus":
        return "holidays";
      case "clock":
        return "inbox_requests";
      default:
        return "attendance";
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map((metric, idx) => (
        <div
          key={idx}
          data-icon-trigger="true"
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
              className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 ${metric.iconBgClass} ${metric.iconBorderClass}`}
            >
              <AnimatedIcon name={getIconKey(metric.iconName)} size={22} />
            </div>
          </div>

          {/* Watermark Background Graphic */}
          {metric.bgImage && (
            <img
              src={metric.bgImage}
              alt=""
              className="absolute bottom-0 right-0 w-24 h-auto pointer-events-none opacity-40 dark:opacity-20 select-none z-0"
            />
          )}
        </div>
      ))}
    </div>
  );
};
