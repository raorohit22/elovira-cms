/**
 * @file payroll.ts
 * @description Enterprise TypeScript domain definitions for HRM Payroll module matching payroll.html and payroll-2.html.
 *
 * @module features/hrm/payroll/types/payroll
 */

export interface PayrollEarnings {
  basicSalary: number;
  da: number; // 40%
  hra: number; // 15%
  conveyance: number;
  medicalAllowance: number;
  others: number;
}

export interface PayrollDeductions {
  tds: number;
  esi: number;
  pf: number;
  profTax: number;
  labourWelfare: number;
  others: number;
}

export interface PayrollRecord {
  id: string; // e.g. "pay-01"
  employeeId: string;
  employeeName: string;
  employeeAvatar: string;
  email: string;
  joiningDate: string;
  role: string;
  salary: number; // Net monthly salary
  earnings: PayrollEarnings;
  deductions: PayrollDeductions;
}

export interface PayrollFormData {
  employeeName: string;
  netSalary: number;
  earnings: PayrollEarnings;
  deductions: PayrollDeductions;
}
