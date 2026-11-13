/**
 * @file mock-designations.ts
 * @description Standardized initial mock dataset for HRM Designation module matching designation.html.
 *
 * Contains 10 clinical and administrative hospital roles with assigned departments,
 * staff classifications, creation dates, operational statuses, and clinical descriptions.
 *
 * @module features/hrm/designation/data/mock-designations
 */

import type { Designation } from "../types/designation";

export const INITIAL_DESIGNATIONS: Designation[] = [
  {
    id: "des-01",
    name: "Nurse",
    department: "Nursing",
    type: "Staff",
    createdDate: "22 Apr 2025",
    status: "Active",
    description: "A nurse provides direct patient care, medication administration, and clinical ward support.",
  },
  {
    id: "des-02",
    name: "Pharmacist",
    department: "Pharmacy",
    type: "Staff",
    createdDate: "12 Apr 2025",
    status: "Inactive",
    description: "Dispenses prescribed pharmaceuticals and counsels patients on optimal medicine usage.",
  },
  {
    id: "des-03",
    name: "Receptionist",
    department: "Administration",
    type: "Staff",
    createdDate: "01 Apr 2025",
    status: "Active",
    description: "Manages front-desk patient intake, registration, appointment scheduling, and inquiries.",
  },
  {
    id: "des-04",
    name: "Technician",
    department: "Laboratory",
    type: "Staff",
    createdDate: "05 Mar 2025",
    status: "Active",
    description: "Operates complex clinical laboratory equipment and performs diagnostic specimen testing.",
  },
  {
    id: "des-05",
    name: "Medical Assistant",
    department: "Nursing",
    type: "Staff",
    createdDate: "20 Mar 2025",
    status: "Active",
    description: "Assists healthcare practitioners with basic triage, vital signs, and outpatient records.",
  },
  {
    id: "des-06",
    name: "Phlebotomist",
    department: "Laboratory",
    type: "Staff",
    createdDate: "01 Mar 2025",
    status: "Active",
    description: "Performs venipuncture to collect clinical blood specimens for laboratory analysis.",
  },
  {
    id: "des-07",
    name: "Dialysis Technician",
    department: "Nephrology",
    type: "Staff",
    createdDate: "15 Feb 2025",
    status: "Inactive",
    description: "Prepares and operates hemodialysis machines for renal care patients under physician orders.",
  },
  {
    id: "des-08",
    name: "Medical Coder",
    department: "Billing",
    type: "Staff",
    createdDate: "09 Feb 2025",
    status: "Active",
    description: "Translates medical charts and clinical diagnoses into standardized ICD/CPT billing codes.",
  },
  {
    id: "des-09",
    name: "Chiropractor",
    department: "Rehabilitation",
    type: "Doctor",
    createdDate: "01 Feb 2025",
    status: "Active",
    description: "Diagnoses and treats musculoskeletal dysfunctions with targeted neuromuscular therapy.",
  },
  {
    id: "des-10",
    name: "Acupuncturist",
    department: "Rehabilitation",
    type: "Doctor",
    createdDate: "12 Jan 2025",
    status: "Active",
    description: "Administers holistic therapeutic acupuncture treatments for acute and chronic pain management.",
  },
];

export const AVAILABLE_DEPARTMENTS: string[] = [
  "Nursing",
  "Pharmacy",
  "Laboratory",
  "Billing",
  "Administration",
  "Nephrology",
  "Rehabilitation",
  "Cardiology",
  "Anesthesia",
  "General Medicine",
];
