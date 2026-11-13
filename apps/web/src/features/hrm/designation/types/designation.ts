/**
 * @file designation.ts
 * @description Enterprise TypeScript definitions for HRM Designation module matching designation.html.
 *
 * Implements strict domain models for designations, form data, operational statuses,
 * and category classifications (Staff vs Doctor).
 *
 * @module features/hrm/designation/types/designation
 */

export type DesignationStatus = "Active" | "Inactive";

export type DesignationType = "Staff" | "Doctor";

export interface Designation {
  id: string;
  name: string;
  department: string;
  type: DesignationType;
  createdDate: string;
  status: DesignationStatus;
  description?: string;
}

export interface DesignationFormData {
  name: string;
  department: string;
  type: DesignationType;
  description?: string;
  status: DesignationStatus;
  createdDate?: Date;
}
