/**
 * @file types.ts
 * @description Data interfaces and types for Patient Dashboard components matching patient-dashboard.html.
 *
 * @module features/patient-dashboard/types
 */

export type AppointmentStatus = "Checked Out" | "Checked in" | "Cancelled" | "Schedule";
export type TransactionStatus = "Success" | "Failed";

export interface PatientDoctorItem {
  id: string;
  name: string;
  specialty: string;
  avatar: string;
  bookingsCount: number;
}

export interface PatientPrescriptionItem {
  id: string;
  title: string;
  date: string;
}

export interface PatientActivityItem {
  id: string;
  title: string;
  description?: string;
  time: string;
  color: "success" | "danger" | "warning" | "info";
}

export interface PatientVitalItem {
  id: string;
  label: string;
  value: string | number;
  unit: string;
  icon: string;
}

export interface PatientTransactionItem {
  id: string;
  doctorName: string;
  doctorSpecialty: string;
  doctorAvatar: string;
  type: string;
  amount: number;
  status: TransactionStatus;
}

export interface PatientAppointmentRecord {
  id: string;
  doctorName: string;
  doctorSpecialty: string;
  doctorAvatar: string;
  dateTime: string;
  fee: number;
  mode: "Online" | "In-Person";
  status: AppointmentStatus;
}
