/**
 * @file staff.ts
 * @description Enterprise TypeScript definitions for Human Resource Management (HRM) Staff module.
 * Represents staff profiles, designations, roles, contact metadata, and payroll history.
 *
 * @module features/hrm/staffs/types/staff
 */

export type StaffStatus = "Available" | "Unavailable";

export type StaffRole =
  | "Admin"
  | "Reception"
  | "Nurse"
  | "Nurse (RN)"
  | "Nurse Practitioner"
  | "Doctor"
  | "Technician"
  | "Billing"
  | "Pharmacy";

export type StaffDesignation =
  | "Admin Officer"
  | "Front Officer"
  | "Front Office Executive"
  | "Medical Recorder"
  | "Billing Executive"
  | "Nurse"
  | "Staff Nurse"
  | "HR Executive"
  | "Nurse Specialist"
  | "Call Center";

export type StaffGender = "Male" | "Female" | "Other";

export type StaffBloodGroup =
  | "O+"
  | "O-"
  | "A+"
  | "A-"
  | "B+"
  | "B-"
  | "AB+"
  | "AB-";

export type StaffType = "Permanent" | "Contract" | "Part-time";

export interface StaffSalaryRecord {
  id: string;
  creditDate: string;
  amount: number;
  salaryFor: string;
  status: "Paid" | "Pending";
}

export interface Staff {
  id: string;
  staffId: string; // e.g. #STF020
  name: string;
  avatar?: string;
  role: string;
  designation: string;
  phone: string;
  email: string;
  dob: string;
  gender: StaffGender;
  bloodGroup: StaffBloodGroup;
  joiningDate: string;
  staffType: StaffType;
  addressLine1: string;
  addressLine2?: string;
  country: string;
  state: string;
  city: string;
  pincode: string;
  status: StaffStatus;
  salaryHistory?: StaffSalaryRecord[];
}

export interface StaffFormData {
  name: string;
  avatar?: string;
  role: string;
  designation: string;
  phone: string;
  email: string;
  dob?: Date;
  gender: StaffGender;
  bloodGroup: StaffBloodGroup;
  joiningDate?: Date;
  staffType: StaffType;
  addressLine1: string;
  addressLine2?: string;
  country: string;
  state: string;
  city: string;
  pincode: string;
  status: StaffStatus;
  createLogin?: boolean;
  loginPassword?: string;
  assignedRoleIds?: string[];
}
