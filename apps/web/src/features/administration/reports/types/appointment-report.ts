/**
 * @file appointment-report.ts
 * @description Enterprise TypeScript models for Appointment Report matching appointment-report.html.
 *
 * Implements:
 * - AppointmentReportStatus union type ("Checked Out" | "Checked In" | "Cancelled" | "Schedule" | "Confirmed")
 * - AppointmentReportItem representing each appointment transaction row
 * - AppointmentReportFilter for date range, patient, location, practitioner, designation, status filtering
 * - AppointmentReportKPICardData for the top 4 summary metric cards
 *
 * @module features/administration/reports/types/appointment-report
 */

export type AppointmentReportStatus =
  | "Checked Out"
  | "Checked In"
  | "Cancelled"
  | "Schedule"
  | "Confirmed";

export interface AppointmentReportItem {
  id: string;
  patientName: string;
  patientAvatar?: string;
  dateTime: string;
  invoiceId: string;
  practitionerName: string;
  designation: string;
  location: string;
  status: AppointmentReportStatus;
}

export interface AppointmentReportFilter {
  dateRange?: string;
  patient?: string;
  location?: string;
  practitioner?: string;
  designation?: string;
  status?: string;
}

export interface AppointmentReportKPICardData {
  title: string;
  value: string;
  trendPercentage: string;
  isPositive: boolean;
  colorScheme: "primary" | "success" | "warning" | "danger";
  chartData: number[];
}
