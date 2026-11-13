/**
 * @file AttendanceLegend.tsx
 * @description Status indicator badge legend for Attendance Matrix matching attendance.html.
 *
 * Implements:
 * - Present badge (soft green border)
 * - Absent badge (soft red border)
 * - Holiday badge (soft blue border)
 *
 * @module features/hrm/attendance/components/AttendanceLegend
 */

import React from "react";
import { Badge } from "@/components/ui/badge";

export const AttendanceLegend: React.FC = () => {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Present Legend */}
      <Badge
        variant="outline"
        className="border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-xs font-medium px-2.5 py-1 rounded-sm flex items-center gap-1.5"
      >
        <span className="w-2 h-2 rounded-[2px] bg-emerald-500" />
        Present
      </Badge>

      {/* Absent Legend */}
      <Badge
        variant="outline"
        className="border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 text-xs font-medium px-2.5 py-1 rounded-sm flex items-center gap-1.5"
      >
        <span className="w-2 h-2 rounded-[2px] bg-rose-500" />
        Absent
      </Badge>

      {/* Holiday Legend */}
      <Badge
        variant="outline"
        className="border-sky-300 dark:border-sky-800 text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/40 text-xs font-medium px-2.5 py-1 rounded-sm flex items-center gap-1.5"
      >
        <span className="w-2 h-2 rounded-[2px] bg-sky-500" />
        Holiday
      </Badge>
    </div>
  );
};
