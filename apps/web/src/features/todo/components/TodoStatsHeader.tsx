/**
 * Clinical Todo Header & KPI Metrics Bar Component
 *
 * Displays overview stats across clinical checklist workflows:
 * - Headline badge with total active items counter (`+12`).
 * - Divided sub-counters: Total Task, Pending Task, and Completed Task counts.
 *
 * @module features/todo/components/TodoStatsHeader
 */

import React from "react";
import { Badge } from "@/components/ui/badge";

export interface TodoStatsHeaderProps {
  total: number;
  pending: number;
  completed: number;
}

/**
 * TodoStatsHeader Component
 *
 * Displays the top-level stats header matching todo.html with live counts
 * for Total Tasks, Pending Tasks, and Completed Tasks.
 */
export const TodoStatsHeader: React.FC<TodoStatsHeaderProps> = ({
  total,
  pending,
  completed,
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
      {/* Left side: Total Todo title + badge */}
      <div className="flex items-center">
        <h6 className="text-[16px] font-semibold text-slate-900 dark:text-white m-0">
          Total Todo
        </h6>
        <Badge
          variant="outline"
          className="ml-2 bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-0 rounded-full px-2 py-0 text-[11px] font-medium"
        >
          +{total}
        </Badge>
      </div>

      {/* Right side: Detailed counters with dividers */}
      <div className="flex items-center flex-wrap gap-2 text-[14px] text-slate-500 dark:text-slate-400">
        <div className="flex items-center pr-2 border-r border-slate-200 dark:border-slate-800">
          <span>Total Task : </span>
          <span className="font-semibold text-slate-900 dark:text-white ml-1">
            {total}
          </span>
        </div>
        <div className="flex items-center pr-2 border-r border-slate-200 dark:border-slate-800">
          <span>Pending : </span>
          <span className="font-semibold text-slate-900 dark:text-white ml-1">
            {pending}
          </span>
        </div>
        <div className="flex items-center">
          <span>Completed : </span>
          <span className="font-semibold text-slate-900 dark:text-white ml-1">
            {completed}
          </span>
        </div>
      </div>
    </div>
  );
};
