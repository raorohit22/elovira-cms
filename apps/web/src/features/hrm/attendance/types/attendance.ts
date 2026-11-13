/**
 * @file attendance.ts
 * @description Enterprise TypeScript domain definitions for HRM Attendance module matching attendance.html.
 *
 * Implements strict domain models for attendance records, operational statuses,
 * day matrix mappings, staff attendance profiles, and filter states.
 *
 * @module features/hrm/attendance/types/attendance
 */

export type AttendanceStatus = "present" | "absent" | "holiday";

export interface DayRecord {
  day: number;
  status: AttendanceStatus;
}

export interface StaffAttendance {
  id: string;
  name: string;
  role: string;
  avatar: string;
  department: string;
  percentage: number;
  records: Record<number, AttendanceStatus>;
}

export interface AttendanceFilterState {
  searchQuery: string;
  month: string;
  dateRange: string;
}

export interface AttendanceLegendItem {
  status: AttendanceStatus;
  label: string;
  bgClass: string;
  badgeClass: string;
  dotClass: string;
}
