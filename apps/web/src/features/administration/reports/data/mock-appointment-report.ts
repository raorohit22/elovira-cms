/**
 * @file mock-appointment-report.ts
 * @description Mock data and reference options for Appointment Report matching appointment-report.html.
 *
 * Implements:
 * - 10 authentic appointment report records with patient names, dates, invoice IDs, practitioners, locations, and statuses
 * - 4 summary KPI card models with sparkline bar series data
 * - Reference filter options for Patients, Locations, Practitioners, Designations, and Statuses
 *
 * @module features/administration/reports/data/mock-appointment-report
 */

import type {
  AppointmentReportItem,
  AppointmentReportKPICardData,
} from "../types/appointment-report";

export const INITIAL_APPOINTMENT_REPORT_ITEMS: AppointmentReportItem[] = [
  {
    id: "app-1",
    patientName: "Alberto Ripley",
    dateTime: "May 27 2025 - 09:30 AM",
    invoiceId: "#INV0020",
    practitionerName: "Dr. Mick Thompson",
    designation: "Cardiologist",
    location: "California",
    status: "Checked Out",
  },
  {
    id: "app-2",
    patientName: "Susan Babin",
    dateTime: "May 27 2025 - 10:00 AM",
    invoiceId: "#INV0019",
    practitionerName: "Dr. Sarah Johnson",
    designation: "Orthopedic Surgeon",
    location: "Texas",
    status: "Checked In",
  },
  {
    id: "app-3",
    patientName: "Carol Lam",
    dateTime: "May 28 2025 - 10:00 AM",
    invoiceId: "#INV0018",
    practitionerName: "Dr. Emily Carter",
    designation: "Pediatrician",
    location: "New York",
    status: "Cancelled",
  },
  {
    id: "app-4",
    patientName: "Marsha Noland",
    dateTime: "May 28 2025 - 10:30 AM",
    invoiceId: "#INV0017",
    practitionerName: "Dr. David Lee",
    designation: "Gynecologist",
    location: "Florida",
    status: "Schedule",
  },
  {
    id: "app-5",
    patientName: "Irma Armstrong",
    dateTime: "May 28 2025 - 11: 15 AM",
    invoiceId: "#INV0016",
    practitionerName: "Dr. Anna Kim",
    designation: "Psychiatrist",
    location: "Illinois",
    status: "Confirmed",
  },
  {
    id: "app-6",
    patientName: "Jesus Adams",
    dateTime: "May 29 2025 - 11:30 AM",
    invoiceId: "#INV0015",
    practitionerName: "Dr. John Smith",
    designation: "Neurosurgeon",
    location: "Pennsylvania",
    status: "Confirmed",
  },
  {
    id: "app-7",
    patientName: "Ezra Belcher",
    dateTime: "May 30 2025 - 09:30 AM",
    invoiceId: "#INV0014",
    practitionerName: "Dr. Lisa White",
    designation: "Oncologist",
    location: "Ohio",
    status: "Cancelled",
  },
  {
    id: "app-8",
    patientName: "Glen Lentz",
    dateTime: "May 30 2025 - 10:00 AM",
    invoiceId: "#INV0013",
    practitionerName: "Dr. Patricia Brown",
    designation: "Dermatologist",
    location: "Georgia",
    status: "Confirmed",
  },
  {
    id: "app-9",
    patientName: "Bernard Griffith",
    dateTime: "May 30 2025 - 11:00 AM",
    invoiceId: "#INV0012",
    practitionerName: "Dr. Rachel Green",
    designation: "Cardiologist",
    location: "North Carolina",
    status: "Checked Out",
  },
  {
    id: "app-10",
    patientName: "John Elsass",
    dateTime: "May 30 2025 - 11:00 AM",
    invoiceId: "#INV0011",
    practitionerName: "Dr. Michael Smith",
    designation: "Orthopedic Surgeon",
    location: "Michigan",
    status: "Schedule",
  },
];

export const INITIAL_APPOINTMENT_KPIS: AppointmentReportKPICardData[] = [
  {
    title: "Total Appointments",
    value: "850",
    trendPercentage: "+10%",
    isPositive: true,
    colorScheme: "primary",
    chartData: [40, 50, 100, 100, 70],
  },
  {
    title: "Completed",
    value: "720",
    trendPercentage: "+11.5%",
    isPositive: true,
    colorScheme: "success",
    chartData: [40, 50, 100, 100, 70],
  },
  {
    title: "Cancelled",
    value: "65",
    trendPercentage: "+8.43%",
    isPositive: true,
    colorScheme: "warning",
    chartData: [40, 50, 100, 100, 70],
  },
  {
    title: "Rescheduled",
    value: "40",
    trendPercentage: "+6.58%",
    isPositive: true,
    colorScheme: "danger",
    chartData: [40, 50, 100, 100, 70],
  },
];

export const PATIENT_OPTIONS: string[] = [
  "All",
  "Alberto Ripley",
  "Susan Babin",
  "Martin Lisa",
  "Stella Mary",
  "Carol Lam",
  "Marsha Noland",
  "Irma Armstrong",
  "Jesus Adams",
  "Ezra Belcher",
  "Glen Lentz",
  "Bernard Griffith",
  "John Elsass",
];

export const LOCATION_OPTIONS: string[] = [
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

export const PRACTITIONER_OPTIONS: string[] = [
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

export const DESIGNATION_OPTIONS: string[] = [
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

export const STATUS_OPTIONS: string[] = [
  "All",
  "Checked Out",
  "Checked In",
  "Cancelled",
  "Schedule",
  "Confirmed",
];
