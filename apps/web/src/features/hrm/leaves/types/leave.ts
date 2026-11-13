/**
 * @file leave.ts
 * @description Enterprise TypeScript domain definitions for HRM Leaves and Leave Types modules.
 * Matching leaves.html and leave-type.html.
 *
 * @module features/hrm/leaves/types/leave
 */

export type LeaveStatus = "Approved" | "Rejected" | "Pending";

export type LeaveCategory =
  | "Sick Leave"
  | "Casual Leave"
  | "Emergency"
  | "Vacation"
  | "Maternity"
  | "Paternity";

export type LeaveDuration = "Full Day" | "Half Day";

export type LeaveTypeStatus = "Active" | "Inactive";

export interface LeaveRequest {
  id: string; // e.g. "EMP020"
  employeeId: string;
  employeeName: string;
  employeeAvatar: string;
  leaveType: LeaveCategory;
  fromDate: string;
  toDate: string;
  daysCount: number;
  appliedOn: string;
  status: LeaveStatus;
  duration?: LeaveDuration;
  reason?: string;
}

export interface LeaveFormData {
  employeeName: string;
  leaveType: LeaveCategory;
  fromDate: Date;
  toDate: Date;
  daysCount: number;
  duration?: LeaveDuration;
  reason?: string;
  status?: LeaveStatus;
}

export interface LeaveTypeItem {
  id: string;
  name: string;
  quota: number;
  createdOn: string;
  status: LeaveTypeStatus;
  description?: string;
}

export interface LeaveTypeFormData {
  name: string;
  quota: number;
  status: LeaveTypeStatus;
  description?: string;
}

export interface LeaveMetricItem {
  title: string;
  value: number | string;
  changePercent: string;
  isPositive: boolean;
  iconBgClass: string;
  iconBorderClass: string;
  iconTextClass: string;
  bgImage: string;
  iconName: "user-check" | "user-x" | "user-minus" | "clock";
}
