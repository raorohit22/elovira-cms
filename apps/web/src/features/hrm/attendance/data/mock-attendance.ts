/**
 * @file mock-attendance.ts
 * @description Standardized initial mock dataset for HRM Attendance matrix matching attendance.html.
 *
 * Implements 10 staff member attendance profiles with daily presence/absence records
 * for 30 days of the month, recurring weekend holidays, and attendance percentage scores.
 *
 * @module features/hrm/attendance/data/mock-attendance
 */

import type { StaffAttendance, AttendanceStatus } from "../types/attendance";

import user08 from "@/assets/img/users/user-08.jpg";
import user03 from "@/assets/img/users/user-03.jpg";
import user04 from "@/assets/img/users/user-04.jpg";
import user05 from "@/assets/img/users/user-05.jpg";
import user06 from "@/assets/img/users/user-06.jpg";
import user07 from "@/assets/img/users/user-07.jpg";
import user02 from "@/assets/img/users/user-02.jpg";
import user25 from "@/assets/img/users/user-25.jpg";
import user29 from "@/assets/img/users/user-29.jpg";
import user12 from "@/assets/img/users/user-12.jpg";

/** Weekend / official holiday days in a 30-day cycle matching template */
export const HOLIDAY_DAYS = [5, 6, 12, 13, 19, 20, 26, 27];

/**
 * Builds a 30-day record dictionary for a staff member based on holiday patterns
 * and specific absent days.
 */
function createStaffRecords(absentDays: number[]): Record<number, AttendanceStatus> {
  const records: Record<number, AttendanceStatus> = {};
  for (let day = 1; day <= 30; day++) {
    if (HOLIDAY_DAYS.includes(day)) {
      records[day] = "holiday";
    } else if (absentDays.includes(day)) {
      records[day] = "absent";
    } else {
      records[day] = "present";
    }
  }
  return records;
}

export const INITIAL_ATTENDANCE: StaffAttendance[] = [
  {
    id: "att-01",
    name: "James Adair",
    role: "Senior Physician",
    department: "Cardiology",
    avatar: user08,
    percentage: 100,
    records: createStaffRecords([]),
  },
  {
    id: "att-02",
    name: "Adam Milne",
    role: "Registered Nurse",
    department: "Nursing",
    avatar: user03,
    percentage: 70,
    records: createStaffRecords([2, 9, 15, 22, 30]),
  },
  {
    id: "att-03",
    name: "Richard Clark",
    role: "Lab Technician",
    department: "Laboratory",
    avatar: user04,
    percentage: 75,
    records: createStaffRecords([1, 4, 8, 17, 21, 30]),
  },
  {
    id: "att-04",
    name: "Robert Reid",
    role: "Medical Officer",
    department: "General Medicine",
    avatar: user05,
    percentage: 40,
    records: createStaffRecords([1, 4, 8, 14, 15, 21, 25, 28]),
  },
  {
    id: "att-05",
    name: "Dottie Jeny",
    role: "Head Nurse",
    department: "Pediatrics",
    avatar: user06,
    percentage: 85,
    records: createStaffRecords([3, 7, 16, 21]),
  },
  {
    id: "att-06",
    name: "Cheryl Bilodeau",
    role: "Chief Pharmacist",
    department: "Pharmacy",
    avatar: user07,
    percentage: 92,
    records: createStaffRecords([2, 14, 22]),
  },
  {
    id: "att-07",
    name: "Valerie Padgett",
    role: "Front Office Executive",
    department: "Administration",
    avatar: user02,
    percentage: 55,
    records: createStaffRecords([1, 8, 9, 16, 21, 29]),
  },
  {
    id: "att-08",
    name: "Diane Nash",
    role: "Billing Coordinator",
    department: "Billing",
    avatar: user25,
    percentage: 70,
    records: createStaffRecords([3, 11, 14, 21, 30]),
  },
  {
    id: "att-09",
    name: "Sally Cavazos",
    role: "Radiology Specialist",
    department: "Radiology",
    avatar: user29,
    percentage: 60,
    records: createStaffRecords([2, 8, 14, 18, 22, 29]),
  },
  {
    id: "att-10",
    name: "Forest Heath",
    role: "Clinical Psychologist",
    department: "Counseling",
    avatar: user12,
    percentage: 80,
    records: createStaffRecords([7, 14, 22, 28]),
  },
];
