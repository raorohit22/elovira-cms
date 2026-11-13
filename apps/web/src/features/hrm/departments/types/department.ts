/**
 * @file department.ts
 * @description Enterprise TypeScript definitions for HRM Departments module matching hrm-departments.html.
 *
 * @module features/hrm/departments/types/department
 */

export type DepartmentStatus = "Active" | "Inactive";

export interface Department {
  id: string;
  name: string;
  createdDate: string;
  doctorCount: number;
  status: DepartmentStatus;
  description?: string;
}

export interface DepartmentFormData {
  name: string;
  description?: string;
  status: DepartmentStatus;
  createdDate?: Date;
  doctorCount?: number;
}
