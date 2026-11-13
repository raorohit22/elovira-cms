/**
 * @file mock-services.ts
 * @description Initial mock data for clinic services matching original services.html.
 *
 * @module features/services/data
 */

import type { Service } from "../types/service";

export const INITIAL_SERVICES: Service[] = [
  {
    id: "srv-001",
    name: "General Consultation",
    department: "General Medicine",
    price: 200,
    status: "Active",
    createdAt: "2026-01-10",
  },
  {
    id: "srv-002",
    name: "Dental Cleaning",
    department: "Dentistry",
    price: 180,
    status: "Inactive",
    createdAt: "2026-01-12",
  },
  {
    id: "srv-003",
    name: "Eye Checkup",
    department: "Ophthalmology",
    price: 150,
    status: "Active",
    createdAt: "2026-01-15",
  },
  {
    id: "srv-004",
    name: "X-Ray",
    department: "Radiology",
    price: 80,
    status: "Active",
    createdAt: "2026-01-18",
  },
  {
    id: "srv-005",
    name: "Physiotherapy Session",
    department: "Physiotherapy",
    price: 130,
    status: "Active",
    createdAt: "2026-01-20",
  },
  {
    id: "srv-006",
    name: "Cardiac Screening",
    department: "Cardiology",
    price: 300,
    status: "Active",
    createdAt: "2026-01-22",
  },
  {
    id: "srv-007",
    name: "Skin Allergy Test",
    department: "Dermatology",
    price: 220,
    status: "Inactive",
    createdAt: "2026-01-25",
  },
  {
    id: "srv-008",
    name: "Blood Test",
    department: "Pathology",
    price: 150,
    status: "Active",
    createdAt: "2026-01-28",
  },
  {
    id: "srv-009",
    name: "ENT Consultation",
    department: "ENT",
    price: 230,
    status: "Active",
    createdAt: "2026-02-01",
  },
  {
    id: "srv-010",
    name: "Nutrition Counseling",
    department: "Nutrition",
    price: 250,
    status: "Active",
    createdAt: "2026-02-05",
  },
  {
    id: "srv-011",
    name: "MRI Brain Scan",
    department: "Radiology",
    price: 450,
    status: "Active",
    createdAt: "2026-02-08",
  },
  {
    id: "srv-012",
    name: "Root Canal Treatment",
    department: "Dentistry",
    price: 350,
    status: "Active",
    createdAt: "2026-02-10",
  },
];
