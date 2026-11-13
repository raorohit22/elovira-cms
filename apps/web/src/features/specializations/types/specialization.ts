/**
 * @file specialization.ts
 * @description Type definitions and contracts for Clinic Medical Specializations.
 *
 * Implements enterprise types matching specializations.html:
 * - Specialization entity model
 * - Form data contract for creation and editing
 * - Controlled status union (Active / Inactive)
 *
 * @module features/specializations/types
 */

export type SpecializationStatus = "Active" | "Inactive";

export interface Specialization {
  id: string;
  name: string;
  description?: string;
  image?: string;
  createdDate: string;
  doctorCount: number;
  status: SpecializationStatus;
}

export interface SpecializationFormData {
  name: string;
  description?: string;
  image?: string;
  status?: SpecializationStatus;
}
