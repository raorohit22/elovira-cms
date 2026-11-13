/**
 * Clinical Patients Domain Entity Models & Contracts
 *
 * Defines patient records, attending physician references, settlement status,
 * and filter criteria for the Patients directory.
 *
 * @module features/patients/types/patient
 */

export type PatientStatus = "Available" | "Unavailable";

/**
 * Attending clinical physician reference attached to a patient.
 */
export interface PatientDoctor {
  id: string;
  name: string;
  avatar: string;
  specialization: string;
}

/**
 * Enterprise patient record matching preclinic `patients.html`.
 */
export interface Patient {
  id: string;
  name: string;
  avatar: string;
  age: number;
  gender: "Male" | "Female" | "Other";
  phone: string;
  doctor: PatientDoctor;
  address: string;
  lastVisit: string;
  status: PatientStatus;
  email?: string;
}

/**
 * Filter and query state model for the Patients table.
 */
export interface PatientFilterState {
  search: string;
  status: "all" | PatientStatus;
  sortBy: "recent" | "oldest" | "name";
}
