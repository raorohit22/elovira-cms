/**
 * @file patient-report.ts
 * @description Enterprise TypeScript models for Patients Report matching patient-report.html.
 *
 * Implements:
 * - PatientReportStatus union type ("Available" | "Unavailable")
 * - PatientReportItem representing each patient report row
 * - PatientReportFilter for multi-criteria filtering
 * - PatientReportKPICardData for top-level summary metric cards
 *
 * @module features/administration/reports/types/patient-report
 */

export type PatientReportStatus = "Available" | "Unavailable";

export interface PatientReportItem {
  id: string;
  patientName: string;
  ageGender: string;
  phone: string;
  email: string;
  practitionerName: string;
  designation: string;
  location: string;
  lastVisit: string;
  status: PatientReportStatus;
}

export interface PatientReportFilter {
  dateRange?: string;
  patient?: string;
  location?: string;
  practitioner?: string;
  designation?: string;
  status?: string;
}

export interface PatientReportKPICardData {
  title: string;
  count: string;
  trendPercentage: string;
  isPositive: boolean;
  colorScheme: "primary" | "success" | "warning" | "danger";
  bgImage: string;
}
