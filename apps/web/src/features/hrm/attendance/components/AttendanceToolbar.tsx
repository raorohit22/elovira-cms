/**
 * @file AttendanceToolbar.tsx
 * @description Standardized Search and Date Range filter bar for Attendance Matrix following Shadcn UI principles.
 *
 * Implements:
 * - Search staff filter input
 * - Single canonical DateRangePicker button with calendar popover
 * - Status legend integration (Present, Absent, Holiday)
 *
 * @module features/hrm/attendance/components/AttendanceToolbar
 */

import React from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { DateRangePicker } from "@/components/ui/date-picker";
import { AttendanceLegend } from "./AttendanceLegend";

export interface AttendanceToolbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  dateRange: { from?: Date; to?: Date } | undefined;
  onDateRangeChange: (range?: { from?: Date; to?: Date }) => void;
}

export const AttendanceToolbar: React.FC<AttendanceToolbarProps> = ({
  searchQuery,
  onSearchChange,
  dateRange,
  onDateRangeChange,
}) => {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 bg-white dark:bg-slate-900 rounded-sm border border-slate-200 dark:border-slate-800 shadow-xs">
      {/* Left Section: Search Input & Single Canonical DateRangePicker */}
      <div className="flex items-center gap-3 flex-wrap flex-1">
        {/* Search Input */}
        <div className="relative min-w-[220px] max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            type="text"
            placeholder="Search Staff..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-8.5 h-9 text-xs rounded-sm border-slate-200 dark:border-slate-700 w-full bg-white dark:bg-slate-900"
          />
        </div>

        {/* Single Proper Shadcn UI DateRangePicker Button */}
        <DateRangePicker
          date={dateRange}
          setDate={onDateRangeChange}
          dateFormat="dd MMM yy"
          placeholder="Pick date range"
        />
      </div>

      {/* Right Section: Status Legend */}
      <AttendanceLegend />
    </div>
  );
};
