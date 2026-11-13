/**
 * @file AttendanceMatrixTable.tsx
 * @description Interactive 30-day matrix table for HRM Attendance matching attendance.html.
 *
 * Implements:
 * - Horizontally scrollable container with sticky frozen Staff and % columns
 * - Visual status square indicators (Emerald: Present, Rose: Absent, Sky: Holiday)
 * - Click-to-toggle daily status with dynamic percentage recalculation
 * - Clean enterprise typography and borders
 *
 * @module features/hrm/attendance/components/AttendanceMatrixTable
 */

import React from "react";
import { Badge } from "@/components/ui/badge";
import type { StaffAttendance, AttendanceStatus } from "../types/attendance";
import { HOLIDAY_DAYS } from "../data/mock-attendance";

export interface AttendanceMatrixTableProps {
  staffList: StaffAttendance[];
  onToggleStatus: (staffId: string, day: number) => void;
  daysCount?: number;
}

export const AttendanceMatrixTable: React.FC<AttendanceMatrixTableProps> = ({
  staffList,
  onToggleStatus,
  daysCount = 30,
}) => {
  const days = Array.from({ length: daysCount }, (_, i) => i + 1);

  // Helper for percentage badge styling
  const getPercentageBadgeClass = (pct: number) => {
    if (pct >= 80) {
      return "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40";
    }
    if (pct >= 70) {
      return "border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40";
    }
    if (pct >= 50) {
      return "border-sky-300 dark:border-sky-800 text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/40";
    }
    return "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40";
  };

  // Helper for rendering status squares
  const renderStatusSquare = (status: AttendanceStatus, staffName: string, day: number) => {
    const formattedDay = day < 10 ? `0${day}` : `${day}`;
    if (status === "present") {
      return (
        <span
          title={`${staffName} - Day ${formattedDay}: Present (Click to change)`}
          className="inline-block w-3.5 h-3.5 rounded-[3px] bg-emerald-500 shadow-xs cursor-pointer hover:scale-125 transition-transform"
        />
      );
    }
    if (status === "absent") {
      return (
        <span
          title={`${staffName} - Day ${formattedDay}: Absent (Click to change)`}
          className="inline-block w-3.5 h-3.5 rounded-[3px] bg-rose-500 shadow-xs cursor-pointer hover:scale-125 transition-transform"
        />
      );
    }
    return (
      <span
        title={`${staffName} - Day ${formattedDay}: Holiday (Click to change)`}
        className="inline-block w-3.5 h-3.5 rounded-[3px] bg-sky-500 shadow-xs cursor-pointer hover:scale-125 transition-transform"
      />
    );
  };

  return (
    <div className="w-full rounded-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
      <div className="overflow-x-auto relative">
        <table className="w-full border-collapse text-left text-xs whitespace-nowrap">
          {/* Table Header */}
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-800/80">
              {/* Sticky Staff Header */}
              <th
                scope="col"
                className="sticky left-0 z-30 bg-slate-50 dark:bg-slate-800 min-w-[210px] w-[210px] px-4 py-3 font-semibold text-slate-800 dark:text-slate-200 border-r border-slate-200 dark:border-slate-800 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)]"
              >
                Staff
              </th>

              {/* Sticky % Header */}
              <th
                scope="col"
                className="sticky left-[210px] z-30 bg-slate-50 dark:bg-slate-800 min-w-[75px] w-[75px] px-2 py-3 font-semibold text-center text-slate-800 dark:text-slate-200 border-r border-slate-200 dark:border-slate-800 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)]"
              >
                %
              </th>

              {/* Day Headers 01 - 30 */}
              {days.map((day) => {
                const isHoliday = HOLIDAY_DAYS.includes(day);
                const dayLabel = day < 10 ? `0${day}` : `${day}`;
                return (
                  <th
                    key={day}
                    scope="col"
                    className={`min-w-[35px] w-[35px] text-center px-1 py-3 font-semibold border-r border-slate-100 dark:border-slate-800/70 text-[11px] ${
                      isHoliday
                        ? "text-sky-600 dark:text-sky-400 bg-sky-50/40 dark:bg-sky-950/20"
                        : "text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {dayLabel}
                  </th>
                );
              })}
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {staffList.length === 0 ? (
              <tr>
                <td
                  colSpan={daysCount + 2}
                  className="px-4 py-8 text-center text-slate-500 dark:text-slate-400"
                >
                  No staff attendance records found.
                </td>
              </tr>
            ) : (
              staffList.map((staff) => (
                <tr
                  key={staff.id}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                >
                  {/* Sticky Staff Cell */}
                  <td className="sticky left-0 z-20 bg-white dark:bg-slate-900 min-w-[210px] w-[210px] px-4 py-2.5 border-r border-slate-200 dark:border-slate-800 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)]">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={staff.avatar}
                        alt={staff.name}
                        className="w-8 h-8 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                      />
                      <div className="min-w-0">
                        <span className="font-semibold text-slate-900 dark:text-slate-100 text-xs block leading-tight truncate">
                          {staff.name}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 block leading-tight truncate">
                          {staff.role}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Sticky % Cell */}
                  <td className="sticky left-[210px] z-20 bg-white dark:bg-slate-900 min-w-[75px] w-[75px] px-2 py-2.5 text-center border-r border-slate-200 dark:border-slate-800 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)]">
                    <Badge
                      variant="outline"
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-sm whitespace-nowrap ${getPercentageBadgeClass(
                        staff.percentage
                      )}`}
                    >
                      {staff.percentage}%
                    </Badge>
                  </td>

                  {/* Day Status Cells */}
                  {days.map((day) => {
                    const status = staff.records[day] || "holiday";
                    const isHoliday = HOLIDAY_DAYS.includes(day);
                    return (
                      <td
                        key={day}
                        onClick={() => onToggleStatus(staff.id, day)}
                        className={`min-w-[35px] w-[35px] text-center px-1 py-2.5 border-r border-slate-100 dark:border-slate-800/60 transition-colors select-none ${
                          isHoliday
                            ? "bg-slate-50/30 dark:bg-slate-950/20"
                            : "hover:bg-slate-100/60 dark:hover:bg-slate-800/80"
                        }`}
                      >
                        {renderStatusSquare(status, staff.name, day)}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
