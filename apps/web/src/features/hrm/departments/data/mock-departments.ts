/**
 * @file mock-departments.ts
 * @description Standardized initial mock data for Departments matching hrm-departments.html.
 *
 * @module features/hrm/departments/data/mock-departments
 */

import type { Department } from "../types/department";

export const INITIAL_DEPARTMENTS: Department[] = [
  {
    id: "dep-01",
    name: "Nursing",
    createdDate: "22 Apr 2025",
    doctorCount: 40,
    status: "Active",
    description: "Nursing is caring for and supporting patients across clinical wards.",
  },
  {
    id: "dep-02",
    name: "Pharmacy",
    createdDate: "12 Apr 2025",
    doctorCount: 15,
    status: "Inactive",
    description: "Pharmacy dispenses medications and ensures safe pharmaceuticals distribution.",
  },
  {
    id: "dep-03",
    name: "Laboratory",
    createdDate: "01 Apr 2025",
    doctorCount: 10,
    status: "Active",
    description: "Laboratory conducts diagnostic tests, pathology, and clinical analyses.",
  },
  {
    id: "dep-04",
    name: "Billing",
    createdDate: "05 Mar 2025",
    doctorCount: 13,
    status: "Active",
    description: "Billing handles hospital invoicing, health insurance claims, and accounts.",
  },
  {
    id: "dep-05",
    name: "Anesthesia",
    createdDate: "20 Mar 2025",
    doctorCount: 17,
    status: "Active",
    description: "Anesthesia administers pain relief and sedation during surgical operations.",
  },
  {
    id: "dep-06",
    name: "Administration",
    createdDate: "01 Mar 2025",
    doctorCount: 20,
    status: "Active",
    description: "Administration manages facility operations, human resources, and medical records.",
  },
  {
    id: "dep-07",
    name: "Counseling",
    createdDate: "15 Feb 2025",
    doctorCount: 25,
    status: "Inactive",
    description: "Counseling provides psychological guidance and patient mental health support.",
  },
  {
    id: "dep-08",
    name: "Research",
    createdDate: "09 Feb 2025",
    doctorCount: 15,
    status: "Active",
    description: "Research oversees clinical trials, epidemiology studies, and healthcare innovations.",
  },
  {
    id: "dep-09",
    name: "Biomedical",
    createdDate: "01 Feb 2025",
    doctorCount: 19,
    status: "Active",
    description: "Biomedical maintains hospital electronic machinery and diagnostic equipment.",
  },
  {
    id: "dep-10",
    name: "Rehabilitation",
    createdDate: "12 Jan 2025",
    doctorCount: 24,
    status: "Active",
    description: "Rehabilitation aids physical therapy, occupational recovery, and post-op rehabilitation.",
  },
];
