/**
 * @file index.tsx
 * @description HRM - Attendance matrix route wired cleanly to `/clinic/hrm/attendance`, `/clinic/staff`, and `/clinic/hrm/holidays`.
 * @module routes/hrm/attendance/index
 */

import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button, downloadCSV, toast } from "@elovira/ui";
import { AttendanceToolbar } from "@/features/hrm/attendance/components/AttendanceToolbar";
import { AttendanceMatrixTable } from "@/features/hrm/attendance/components/AttendanceMatrixTable";
import type { AttendanceStatus, StaffAttendance } from "@/features/hrm/attendance/types/attendance";
import {
  useAttendanceMutations,
  useClinicAttendance,
  useClinicHolidays,
  useClinicStaffList,
} from "@/lib/hooks/use-hrm";
import { resolveRoleTokensToNames } from "@/lib/role-display";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function AttendancePage() {
  const now = new Date();
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date } | undefined>({
    from: new Date(now.getFullYear(), now.getMonth(), 1),
    to: now,
  });

  const currentYear = dateRange?.from?.getFullYear() ?? now.getFullYear();
  const currentMonthIndex = dateRange?.from?.getMonth() ?? now.getMonth();
  const selectedMonthLabel = `${MONTH_NAMES[currentMonthIndex]} ${currentYear}`;

  const { data: staffRows = [] } = useClinicStaffList();
  const { data: attendanceRows = [] } = useClinicAttendance();
  const { data: holidayRows = [] } = useClinicHolidays();
  const { upsertAttendance } = useAttendanceMutations();

  const holidayDays = useMemo(() => {
    const days = new Set<number>([7, 14, 21, 28]);
    for (const h of holidayRows) {
      const d = new Date(h.date);
      if (d.getFullYear() === currentYear && d.getMonth() === currentMonthIndex) {
        days.add(d.getDate());
      }
    }
    return Array.from(days).sort((a, b) => a - b);
  }, [holidayRows, currentYear, currentMonthIndex]);

  const attendanceList = useMemo<StaffAttendance[]>(() => {
    const statusMap = new Map<string, AttendanceStatus>();
    for (const row of attendanceRows) {
      const d = new Date(row.attendance_date);
      if (d.getFullYear() === currentYear && d.getMonth() === currentMonthIndex) {
        const raw = String(row.status || "").toUpperCase();
        const mapped: AttendanceStatus =
          raw === "ABSENT" ? "absent" : raw === "HOLIDAY" || raw === "LEAVE" ? "holiday" : "present";
        statusMap.set(`${row.employee_id}:${d.getDate()}`, mapped);
      }
    }

    return staffRows.map((emp) => {
      const records: Record<number, AttendanceStatus> = {};
      let workdays = 0;
      let presentDays = 0;

      for (let day = 1; day <= 30; day += 1) {
        const key = `${emp.id}:${day}`;
        const isHoliday = holidayDays.includes(day);
        const st = statusMap.get(key) || (isHoliday ? "holiday" : "present");
        records[day] = st;
        if (st !== "holiday") {
          workdays += 1;
          if (st === "present") presentDays += 1;
        }
      }

      return {
        id: emp.id,
        name: `${emp.first_name} ${emp.last_name}`.trim(),
        role: resolveRoleTokensToNames([emp.role_name || emp.designation])[0] || emp.designation || "Staff",
        avatar: emp.avatar_url || "",
        department: emp.department_name || emp.role_name || "Clinical Operations",
        percentage: workdays > 0 ? Math.round((presentDays / workdays) * 100) : 100,
        records,
      };
    });
  }, [staffRows, attendanceRows, holidayDays, currentYear, currentMonthIndex]);

  const handleToggleStatus = async (staffId: string, day: number) => {
    const staff = attendanceList.find((s) => s.id === staffId);
    const current = staff?.records[day] || "present";
    const next: AttendanceStatus =
      current === "present" ? "absent" : current === "absent" ? "holiday" : "present";

    const mm = String(currentMonthIndex + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    try {
      await upsertAttendance.mutateAsync({
        employeeId: staffId,
        date: `${currentYear}-${mm}-${dd}`,
        status: next.toUpperCase(),
      });
    } catch {
      toast.error("Failed to save attendance mark");
    }
  };

  const filteredStaffList = useMemo(() => {
    if (!searchQuery.trim()) return attendanceList;
    const q = searchQuery.toLowerCase();
    return attendanceList.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q),
    );
  }, [attendanceList, searchQuery]);

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[{ title: "HRM", path: "#" }, { title: "Attendance" }]}
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              downloadCSV(
                [
                  { id: "name", label: "Staff" },
                  { id: "role", label: "Role" },
                  { id: "department", label: "Department" },
                  { id: "percentage", label: "Attendance %" },
                ],
                filteredStaffList as unknown as Array<Record<string, unknown>>,
                `attendance-${selectedMonthLabel.replace(/\s+/g, "-")}.csv`,
              );
            }}
            className="rounded-sm border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xs text-xs font-medium h-9"
          >
            <Download className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
            Export CSV
          </Button>
        }
      />

      <AttendanceToolbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
      />

      <AttendanceMatrixTable
        staffList={filteredStaffList}
        onToggleStatus={handleToggleStatus}
        daysCount={30}
        holidayDays={holidayDays}
      />
    </div>
  );
}

export default AttendancePage;
