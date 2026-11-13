/**
 * @file types.ts
 * @description Strongly-typed domain models and contracts for Doctor Dashboard matching doctor-dashboard.html.
 *
 * @module features/doctor-dashboard/types
 */

export type DashboardTimeline = "Today" | "Weekly" | "Monthly" | "Yearly";

export type AppointmentStatus = "Checked Out" | "Checked in" | "Cancelled" | "Schedule";

export type ConsultationMode = "Online" | "In-Person";

export interface DoctorAppointmentItem {
  id: string;
  patientName: string;
  patientPhone: string;
  patientAvatar: string;
  dateTime: string;
  mode: ConsultationMode;
  status: AppointmentStatus;
  fee: number;
}

export interface DoctorKPICardData {
  title: string;
  value: number;
  percentageBadge: string;
  trendType: "up" | "down";
  trendPercentage: string;
  trendPeriod: string;
  chartData: number[];
  chartColor: string;
}

export interface DayAvailability {
  day: string;
  timeSlot: string;
  isClosed?: boolean;
}

export interface TopPatientItem {
  id: string;
  name: string;
  phone: string;
  avatar: string;
  appointmentsCount: number;
}
