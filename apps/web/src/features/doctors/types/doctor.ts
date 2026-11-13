/**
 * Doctor Domain Type Definitions
 *
 * Canonical types for the Doctors feature module:
 * - Grid card display properties.
 * - Detail page profile, availability, education, and awards data.
 *
 * @module features/doctors/types/doctor
 */

/** Availability status indicator */
export type DoctorStatus = "Available" | "Unavailable" | "On Leave";

/** Clinical specialization category */
export type DoctorSpecialization =
  | "Cardiologist"
  | "Orthopedic Surgeon"
  | "Pediatrician"
  | "Gynecologist"
  | "Neurologist"
  | "Dermatologist"
  | "General Practitioner"
  | "Psychiatrist";

/** Time slot for availability schedule */
export interface TimeSlot {
  start: string;
  end: string;
}

/** Weekly availability schedule */
export type WeeklySchedule = Record<string, (string | TimeSlot)[]>;

/** Education timeline entry */
export interface EducationEntry {
  institution: string;
  degree: string;
  period: string;
}

/** Award or certification entry */
export interface AwardEntry {
  title: string;
  description: string;
}

/** Doctor entity for grid and detail views */
export interface Doctor {
  id: string;
  name: string;
  specialization: DoctorSpecialization;
  department: string;
  qualification: string;
  avatar: string;
  status: DoctorStatus;
  availableDate: string;
  consultationFee: number;
  price?: number;
  consultationDuration: string;
  clinic: string;
  phone: string;
  email: string;
  location: string;
  dob: string;
  bloodGroup: string;
  experience: string;
  gender: string;
  licenseNumber: string;
  bio: string;
  education?: EducationEntry[];
  awards?: AwardEntry[];
  certifications?: (string | AwardEntry)[];
  schedule?: WeeklySchedule;
}

/** Payload for creating a new doctor */
export interface NewDoctorPayload {
  name: string;
  specialization: DoctorSpecialization;
  department: string;
  qualification: string;
  phone: string;
  email: string;
  consultationFee: string;
  gender: string;
  status: DoctorStatus;
}
