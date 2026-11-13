/**
 * @fileoverview Domain Types & Interfaces for Human Resources & Enterprise Payroll (Wave 6)
 * @module modules/hr/hr.types
 * @description
 * Defines employee management, department hierarchies, shifts, daily attendance,
 * leave allocation/application workflows, salary structures, payroll entries, and GL posting.
 */

export type EmployeeStatus = 'ACTIVE' | 'PROBATION' | 'SUSPENDED' | 'TERMINATED';
export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERN';
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'HALF_DAY' | 'ON_LEAVE';
export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
export type PayrollStatus = 'DRAFT' | 'SUBMITTED' | 'PAID';

export interface DepartmentRecord {
  id: string;
  tenantId: string;
  departmentName: string;
  parentDepartmentId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface EmployeeRecord {
  id: string;
  tenantId: string;
  employeeNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  departmentId: string;
  designation: string;
  status: EmployeeStatus;
  employmentType: EmploymentType;
  joiningDate: Date;
  baseSalary: number;
  currency: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ShiftRecord {
  id: string;
  tenantId: string;
  shiftName: string;
  startTime: string; // "09:00"
  endTime: string;   // "17:00"
  gracePeriodMinutes: number;
  createdAt: Date;
}

export interface ShiftAssignmentRecord {
  id: string;
  tenantId: string;
  employeeId: string;
  shiftId: string;
  startDate: Date;
  endDate?: Date | null;
  createdAt: Date;
}

export interface AttendanceRecord {
  id: string;
  tenantId: string;
  employeeId: string;
  attendanceDate: string; // YYYY-MM-DD
  status: AttendanceStatus;
  inTime?: Date | null;
  outTime?: Date | null;
  shiftId?: string | null;
  lateMinutes: number;
  createdAt: Date;
}

export interface LeaveTypeRecord {
  id: string;
  tenantId: string;
  leaveTypeName: string;
  maxDaysPerYear: number;
  isUnpaid: boolean;
  createdAt: Date;
}

export interface LeaveAllocationRecord {
  id: string;
  tenantId: string;
  employeeId: string;
  leaveTypeId: string;
  year: number;
  totalDays: number;
  usedDays: number;
  remainingDays: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface LeaveApplicationRecord {
  id: string;
  tenantId: string;
  employeeId: string;
  leaveTypeId: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  totalDays: number;
  status: LeaveStatus;
  reason?: string | null;
  approvedBy?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface SalaryComponentItem {
  componentName: string;
  amount: number;
}

export interface SalaryStructureRecord {
  id: string;
  tenantId: string;
  employeeId: string;
  baseSalary: number;
  allowances: SalaryComponentItem[];
  deductions: SalaryComponentItem[];
  currency: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SalarySlipRecord {
  id: string;
  tenantId: string;
  payrollEntryId?: string | null;
  employeeId: string;
  periodStart: string; // YYYY-MM-DD
  periodEnd: string;   // YYYY-MM-DD
  baseSalary: number;
  grossPay: number;
  totalDeductions: number;
  netPay: number;
  status: PayrollStatus;
  journalEntryId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface PayrollEntryRecord {
  id: string;
  tenantId: string;
  periodStart: string;
  periodEnd: string;
  postingDate: Date;
  totalGross: number;
  totalDeductions: number;
  totalNet: number;
  currency: string;
  status: PayrollStatus;
  slipsCount: number;
  createdAt: Date;
  updatedAt: Date;
}
