/**
 * @file index.tsx
 * @description HRM - Attendance directory route component matching attendance.html.
 *
 * Implements:
 * - Enterprise PageHeader with breadcrumb navigation
 * - Search bar and date range selector
 * - Status indicators legend (Present, Absent, Holiday)
 * - 30-day interactive attendance matrix with sticky staff headers
 * - Real-time attendance percentage recalculation upon status changes
 *
 * @module routes/hrm/attendance/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { Download } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";

import { AttendanceToolbar } from "@/features/hrm/attendance/components/AttendanceToolbar";
import { AttendanceMatrixTable } from "@/features/hrm/attendance/components/AttendanceMatrixTable";
import {
  INITIAL_ATTENDANCE,
  HOLIDAY_DAYS,
} from "@/features/hrm/attendance/data/mock-attendance";
import type {
  StaffAttendance,
  AttendanceStatus,
} from "@/features/hrm/attendance/types/attendance";

export const Route = createFileRoute("/hrm/attendance/")({
  component: AttendancePage,
});

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function adaptApiAttendance(empRows: any[]): StaffAttendance[] {
  const grouped = new Map<string, StaffAttendance>();
  for (const r of empRows) {
    if (!grouped.has(r.employee_id)) {
      const records: Record<number, AttendanceStatus> = {};
      for (let i = 1; i <= 31; i++) {
        records[i] = HOLIDAY_DAYS.includes(i) ? "holiday" : "present";
      }
      grouped.set(r.employee_id, {
        id: r.employee_id,
        name: `${r.first_name} ${r.last_name}`,
        role: r.designation,
        avatar: "",
        department: "Clinical Care",
        percentage: 96,
        records,
      });
    }
  }
  return Array.from(grouped.values());
}

function AttendancePage() {
  const { data: apiAttendance } = useQuery<any[]>({
    queryKey: ["clinic-attendance"],
    queryFn: () => apiClient.get<any[]>("/clinic/hrm/attendance"),
  });

  const [attendanceList, setAttendanceList] =
    useState<StaffAttendance[]>(INITIAL_ATTENDANCE);

  useEffect(() => {
    if (apiAttendance && apiAttendance.length > 0) {
      setAttendanceList(adaptApiAttendance(apiAttendance));
    }
  }, [apiAttendance]);

  const [searchQuery, setSearchQuery] = useState("");
  const [currentMonthIndex, setCurrentMonthIndex] = useState(3); // April (0-indexed)
  const [currentYear] = useState(2025);

  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date } | undefined>({
    from: new Date(2025, 3, 16),
    to: new Date(2025, 3, 16),
  });

  const selectedMonthLabel = `${MONTH_NAMES[currentMonthIndex]} ${currentYear}`;

  // Date range change handler
  const handleDateRangeChange = (range?: { from?: Date; to?: Date }) => {
    setDateRange(range);
    if (range?.from) {
      setCurrentMonthIndex(range.from.getMonth());
    }
  };

  // Toggle status for a specific staff member on a specific day
  const handleToggleStatus = (staffId: string, day: number) => {
    setAttendanceList((prevList) =>
      prevList.map((staff) => {
        if (staff.id !== staffId) return staff;

        const currentStatus = staff.records[day] || "present";
        let nextStatus: AttendanceStatus = "present";

        if (currentStatus === "present") nextStatus = "absent";
        else if (currentStatus === "absent") nextStatus = "holiday";
        else nextStatus = "present";

        const updatedRecords = {
          ...staff.records,
          [day]: nextStatus,
        };

        // Recalculate attendance percentage based on 30 days minus holidays
        let totalWorkdays = 0;
        let presentDays = 0;

        for (let d = 1; d <= 30; d++) {
          const s = updatedRecords[d];
          if (!HOLIDAY_DAYS.includes(d)) {
            totalWorkdays++;
            if (s === "present") presentDays++;
          }
        }

        const newPercentage =
          totalWorkdays > 0 ? Math.round((presentDays / totalWorkdays) * 100) : 100;

        return {
          ...staff,
          records: updatedRecords,
          percentage: newPercentage,
        };
      })
    );
  };

  // Filter staff by search query
  const filteredStaffList = useMemo(() => {
    if (!searchQuery.trim()) return attendanceList;
    const query = searchQuery.toLowerCase();
    return attendanceList.filter(
      (staff) =>
        staff.name.toLowerCase().includes(query) ||
        staff.role.toLowerCase().includes(query) ||
        staff.department.toLowerCase().includes(query)
    );
  }, [attendanceList, searchQuery]);

  return (
    <div className="w-full space-y-4">
      {/* Page Header */}
      <PageHeader
        title=""
        breadcrumb={[
          { title: "HRM", path: "#" },
          { title: "Attendance" },
        ]}
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              // Export CSV representation of current month
              const headers = "Staff,Role,Percentage\n";
              const rows = filteredStaffList
                .map((s) => `"${s.name}","${s.role}",${s.percentage}%`)
                .join("\n");
              const blob = new Blob([headers + rows], { type: "text/csv" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `attendance-${selectedMonthLabel.replace(" ", "-")}.csv`;
              a.click();
            }}
            className="rounded-sm border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xs text-xs font-medium h-9"
          >
            <Download className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
            Export CSV
          </Button>
        }
      />

      {/* Attendance Control Toolbar */}
      <AttendanceToolbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        dateRange={dateRange}
        onDateRangeChange={handleDateRangeChange}
      />

      {/* 30-Day Attendance Matrix Table */}
      <AttendanceMatrixTable
        staffList={filteredStaffList}
        onToggleStatus={handleToggleStatus}
        daysCount={30}
      />
    </div>
  );
}

export default AttendancePage;
