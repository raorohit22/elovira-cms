/**
 * @file mock-patient-report.ts
 * @description Mock data and reference options for Patients Report matching patient-report.html.
 *
 * Implements:
 * - 10 authentic patient report records with names, age/gender, contact info, doctors, locations, last visit, and statuses
 * - 4 summary KPI cards with vector background assets (widget-bg-09.svg to widget-bg-12.svg)
 * - Reference filter options for Patient, Location, Practitioner, Designation, and Status
 *
 * @module features/administration/reports/data/mock-patient-report
 */

import widgetBg09 from "@/assets/img/bg/widget-bg-09.svg";
import widgetBg10 from "@/assets/img/bg/widget-bg-10.svg";
import widgetBg11 from "@/assets/img/bg/widget-bg-11.svg";
import widgetBg12 from "@/assets/img/bg/widget-bg-12.svg";
import type {
  PatientReportItem,
  PatientReportKPICardData,
} from "../types/patient-report";

export const INITIAL_PATIENT_REPORT_ITEMS: PatientReportItem[] = [
  {
    id: "pat-1",
    patientName: "Alberto Ripley",
    ageGender: "26/Male",
    phone: "+1 43554 54584",
    email: "james@example.com",
    practitionerName: "Dr. Mick Thompson",
    designation: "Cardiologist",
    location: "California",
    lastVisit: "30 Apr 2025",
    status: "Available",
  },
  {
    id: "pat-2",
    patientName: "Susan Babin",
    ageGender: "21/Female",
    phone: "+1 47554 54585",
    email: "emily@example.com",
    practitionerName: "Dr. Sarah Johnson",
    designation: "Orthopedic Surgeon",
    location: "Texas",
    lastVisit: "15 Apr 2025",
    status: "Unavailable",
  },
  {
    id: "pat-3",
    patientName: "Carol Lam",
    ageGender: "28/Male",
    phone: "+1 54114 54586",
    email: "robert@example.com",
    practitionerName: "Dr. Emily Carter",
    designation: "Pediatrician",
    location: "New York",
    lastVisit: "02 Apr 2025",
    status: "Available",
  },
  {
    id: "pat-4",
    patientName: "Marsha Noland",
    ageGender: "25/Female",
    phone: "+1 51247 54587",
    email: "sophia@example.com",
    practitionerName: "Dr. David Lee",
    designation: "Gynecologist",
    location: "Florida",
    lastVisit: "27 Mar 2025",
    status: "Unavailable",
  },
  {
    id: "pat-5",
    patientName: "Irma Armstrong",
    ageGender: "32/Male",
    phone: "+1 41452 54588",
    email: "daniel@example.com",
    practitionerName: "Dr. Anna Kim",
    designation: "Psychiatrist",
    location: "Illinois",
    lastVisit: "12 Mar 2025",
    status: "Available",
  },
  {
    id: "pat-6",
    patientName: "Jesus Adams",
    ageGender: "27/Female",
    phone: "+1 51425 54589",
    email: "olivia@example.com",
    practitionerName: "Dr. John Smith",
    designation: "Neurosurgeon",
    location: "Pennsylvania",
    lastVisit: "05 Mar 2025",
    status: "Unavailable",
  },
  {
    id: "pat-7",
    patientName: "Ezra Belcher",
    ageGender: "28/Male",
    phone: "+1 42565 54590",
    email: "michael@example.com",
    practitionerName: "Dr. Lisa White",
    designation: "Oncologist",
    location: "Ohio",
    lastVisit: "24 Feb 2025",
    status: "Available",
  },
  {
    id: "pat-8",
    patientName: "Glen Lentz",
    ageGender: "22/Female",
    phone: "+1 51425 54589",
    email: "isabella@example.com",
    practitionerName: "Dr. Patricia Brown",
    designation: "Dermatologist",
    location: "Georgia",
    lastVisit: "16 Feb 2025",
    status: "Unavailable",
  },
  {
    id: "pat-9",
    patientName: "Bernard Griffith",
    ageGender: "34/Male",
    phone: "+1 45214 54591",
    email: "trade@example.com",
    practitionerName: "Dr. Rachel Green",
    designation: "Cardiologist",
    location: "North Carolina",
    lastVisit: "01 Feb 2025",
    status: "Available",
  },
  {
    id: "pat-10",
    patientName: "John Elsass",
    ageGender: "23/Female",
    phone: "+1 41245 54592",
    email: "ava@example.com",
    practitionerName: "Dr. Michael Smith",
    designation: "Orthopedic Surgeon",
    location: "Michigan",
    lastVisit: "25 Jan 2025",
    status: "Unavailable",
  },
];

export const INITIAL_PATIENT_KPIS: PatientReportKPICardData[] = [
  {
    title: "Total Patients",
    count: "1,240",
    trendPercentage: "5.62%",
    isPositive: true,
    colorScheme: "primary",
    bgImage: widgetBg09,
  },
  {
    title: "New Patients",
    count: "210",
    trendPercentage: "11.4%",
    isPositive: true,
    colorScheme: "success",
    bgImage: widgetBg10,
  },
  {
    title: "Appointment Booked",
    count: "500",
    trendPercentage: "8.52%",
    isPositive: true,
    colorScheme: "warning",
    bgImage: widgetBg11,
  },
  {
    title: "Returning Patients",
    count: "380",
    trendPercentage: "7.45%",
    isPositive: false,
    colorScheme: "danger",
    bgImage: widgetBg12,
  },
];

export const PATIENT_REPORT_PATIENTS: string[] = [
  "All",
  "Alberto Ripley",
  "Susan Babin",
  "Martin Lisa",
  "Stella Mary",
  "Carol Lam",
  "Jesus Adams",
  "Ezra Belcher",
  "Marsha Noland",
  "Irma Armstrong",
  "Glen Lentz",
  "Bernard Griffith",
  "John Elsass",
];

export const PATIENT_REPORT_LOCATIONS: string[] = [
  "All",
  "California",
  "Texas",
  "New York",
  "Florida",
  "Illinois",
  "Pennsylvania",
  "Ohio",
  "Georgia",
  "North Carolina",
  "Michigan",
];

export const PATIENT_REPORT_PRACTITIONERS: string[] = [
  "All",
  "Dr. Mick Thompson",
  "Dr. Sarah Johnson",
  "Dr. Emily Carter",
  "Dr. David Lee",
  "Dr. Anna Kim",
  "Dr. John Smith",
  "Dr. Lisa White",
  "Dr. Patricia Brown",
  "Dr. Rachel Green",
  "Dr. Michael Smith",
];

export const PATIENT_REPORT_DESIGNATIONS: string[] = [
  "All",
  "Cardiologist",
  "Orthopedic Surgeon",
  "Pediatrician",
  "Gynecologist",
  "Psychiatrist",
  "Neurosurgeon",
  "Oncologist",
  "Dermatologist",
];

export const PATIENT_REPORT_STATUSES: string[] = [
  "All",
  "Available",
  "Unavailable",
];
