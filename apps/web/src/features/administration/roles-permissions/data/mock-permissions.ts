/**
 * @file mock-permissions.ts
 * @description Standardized initial permission matrices matching permissions.html.
 *
 * Implements:
 * - 4 core hospital sections: Clinic, Hrm, Finance & Accounts, Administration
 * - Exact checkbox states as defined in the HTML template
 * - Support for role-based initial presets
 *
 * @module features/administration/roles-permissions/data/mock-permissions
 */

import type { PermissionSectionGroup } from "../types/permission";

export const INITIAL_PERMISSION_SECTIONS: PermissionSectionGroup[] = [
  {
    id: "clinic",
    title: "Clinic",
    modules: [
      {
        id: "doctors",
        module: "Doctors",
        create: true,
        edit: false,
        delete: false,
        view: false,
      },
      {
        id: "patients",
        module: "Patients",
        create: false,
        edit: true,
        delete: false,
        view: false,
      },
      {
        id: "appointments",
        module: "Appointments",
        create: false,
        edit: false,
        delete: true,
        view: false,
      },
      {
        id: "locations",
        module: "Locations",
        create: false,
        edit: false,
        delete: false,
        view: true,
      },
      {
        id: "visits",
        module: "Visits",
        create: true,
        edit: false,
        delete: false,
        view: false,
      },
      {
        id: "services",
        module: "Services",
        create: false,
        edit: true,
        delete: false,
        view: false,
      },
      {
        id: "clinic-designations",
        module: "Designations",
        create: false,
        edit: false,
        delete: true,
        view: false,
      },
      {
        id: "clinic-departments",
        module: "Departments",
        create: false,
        edit: false,
        delete: false,
        view: true,
      },
      {
        id: "activities",
        module: "Activities",
        create: true,
        edit: false,
        delete: false,
        view: false,
      },
    ],
  },
  {
    id: "hrm",
    title: "Hrm",
    modules: [
      {
        id: "staffs",
        module: "Staffs",
        create: true,
        edit: false,
        delete: false,
        view: false,
      },
      {
        id: "hrm-departments",
        module: "Departments",
        create: false,
        edit: true,
        delete: false,
        view: false,
      },
      {
        id: "hrm-designation",
        module: "Designation",
        create: false,
        edit: false,
        delete: true,
        view: false,
      },
      {
        id: "attendance",
        module: "Attendance",
        create: false,
        edit: false,
        delete: false,
        view: true,
      },
      {
        id: "leaves",
        module: "Leaves",
        create: true,
        edit: false,
        delete: false,
        view: false,
      },
      {
        id: "holidays",
        module: "Holidays",
        create: false,
        edit: true,
        delete: false,
        view: false,
      },
      {
        id: "payroll",
        module: "Payroll",
        create: false,
        edit: false,
        delete: true,
        view: false,
      },
    ],
  },
  {
    id: "finance-accounts",
    title: "Finance & Accounts",
    modules: [
      {
        id: "expenses",
        module: "Expenses",
        create: true,
        edit: false,
        delete: false,
        view: false,
      },
      {
        id: "income",
        module: "Income",
        create: false,
        edit: true,
        delete: false,
        view: false,
      },
      {
        id: "invoices",
        module: "Invoices",
        create: false,
        edit: false,
        delete: true,
        view: false,
      },
      {
        id: "payments",
        module: "Payments",
        create: false,
        edit: false,
        delete: false,
        view: true,
      },
      {
        id: "transactions",
        module: "Transactions",
        create: true,
        edit: false,
        delete: false,
        view: false,
      },
    ],
  },
  {
    id: "administration",
    title: "Administration",
    modules: [
      {
        id: "reports",
        module: "Reports",
        create: true,
        edit: false,
        delete: false,
        view: false,
      },
    ],
  },
];

export const AVAILABLE_ROLES = [
  "Admin",
  "User",
  "Nurse",
  "Receptionist",
  "Lab Technician",
  "Pharmacist",
  "Accountant",
  "Doctor",
  "Radiologist",
];
