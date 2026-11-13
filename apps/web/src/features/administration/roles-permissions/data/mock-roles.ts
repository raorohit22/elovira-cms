/**
 * @file mock-roles.ts
 * @description Standardized initial dataset for Roles & Permissions matching roles-and-permissions.html.
 *
 * Implements:
 * - Hospital staff roles: Admin, Nurse, Receptionist, Lab Technician, Pharmacist, Accountant, Doctor, Radiologist
 * - Created date audit and active/inactive status
 *
 * @module features/administration/roles-permissions/data/mock-roles
 */

import type { RoleItem } from "../types/role";

export const INITIAL_ROLES: RoleItem[] = [
  {
    id: "role-1",
    name: "Admin",
    createdOn: "30 Apr 2025",
    status: "Active",
  },
  {
    id: "role-2",
    name: "Nurse",
    createdOn: "12 Mar 2025",
    status: "Active",
  },
  {
    id: "role-3",
    name: "Receptionist",
    createdOn: "27 Mar 2025",
    status: "Active",
  },
  {
    id: "role-4",
    name: "Lab Technician",
    createdOn: "05 Mar 2025",
    status: "Inactive",
  },
  {
    id: "role-5",
    name: "Pharmacist",
    createdOn: "24 Feb 2025",
    status: "Active",
  },
  {
    id: "role-6",
    name: "Accountant",
    createdOn: "16 Feb 2025",
    status: "Active",
  },
  {
    id: "role-7",
    name: "Doctor",
    createdOn: "10 Feb 2025",
    status: "Active",
  },
  {
    id: "role-8",
    name: "Radiologist",
    createdOn: "02 Feb 2025",
    status: "Active",
  },
];
