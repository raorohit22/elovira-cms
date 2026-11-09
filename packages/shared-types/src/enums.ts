/**
 * @fileoverview Canonical Healthcare Enums for Clinic Management System (CMS)
 * @module @elovira/shared-types/enums
 */

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER',
}

export enum BloodGroup {
  A_POSITIVE = 'A+',
  A_NEGATIVE = 'A-',
  B_POSITIVE = 'B+',
  B_NEGATIVE = 'B-',
  AB_POSITIVE = 'AB+',
  AB_NEGATIVE = 'AB-',
  O_POSITIVE = 'O+',
  O_NEGATIVE = 'O-',
}

export enum AppointmentStatus {
  REQUESTED = 'REQUESTED',
  SCHEDULED = 'SCHEDULED',
  CONFIRMED = 'CONFIRMED',
  CHECKED_IN = 'CHECKED_IN',
  IN_CONSULTATION = 'IN_CONSULTATION',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  NO_SHOW = 'NO_SHOW',
}

export enum QueueStatus {
  WAITING = 'WAITING',
  IN_TRIAGE = 'IN_TRIAGE',
  WITH_DOCTOR = 'WITH_DOCTOR',
  COMPLETED = 'COMPLETED',
  SKIPPED = 'SKIPPED',
}

export enum EncounterType {
  AMBULATORY = 'AMBULATORY',       // Standard Outpatient (OPD)
  EMERGENCY = 'EMERGENCY',         // Urgent / Walk-in Triage
  TELECONSULTATION = 'TELEHEALTH', // Remote Video / Telehealth
  HOME_VISIT = 'HOME_VISIT',
}

export enum EncounterStatus {
  PLANNED = 'PLANNED',
  IN_PROGRESS = 'IN_PROGRESS',
  ON_HOLD = 'ON_HOLD',
  FINISHED = 'FINISHED',
  CANCELLED = 'CANCELLED',
}

export enum DiagnosisType {
  PRIMARY = 'PRIMARY',
  SECONDARY = 'SECONDARY',
  DIFFERENTIAL = 'DIFFERENTIAL',
  PROVISIONAL = 'PROVISIONAL',
}

export enum DocStatus {
  DRAFT = 0,      // Uncommitted editable draft
  SUBMITTED = 1,  // Committed, frozen, posted to ledger
  CANCELLED = 2,  // Voided / reversed
}

export enum PaymentStatus {
  UNPAID = 'UNPAID',
  PARTIALLY_PAID = 'PARTIALLY_PAID',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
  CANCELLED = 'CANCELLED',
}

export enum PaymentMethod {
  CASH = 'CASH',
  CREDIT_CARD = 'CREDIT_CARD',
  DEBIT_CARD = 'DEBIT_CARD',
  UPI = 'UPI',
  BANK_TRANSFER = 'BANK_TRANSFER',
  INSURANCE_TPA = 'INSURANCE_TPA',
  OTHER = 'OTHER',
}

export enum SystemRole {
  SUPER_ADMIN = 'SuperAdmin',
  ORG_ADMIN = 'Admin',
  PHYSICIAN = 'Physician',
  NURSE = 'Nurse',
  PHARMACIST = 'Pharmacist',
  LAB_TECHNICIAN = 'LabTechnician',
  BILLING_CLERK = 'BillingClerk',
  RECEPTIONIST = 'Receptionist',
  PATIENT = 'Patient',
}
