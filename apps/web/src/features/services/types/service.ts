/**
 * @file service.ts
 * @description Type definitions and department constants for Clinic Services.
 *
 * Implements enterprise types matching services.html:
 * - Service entity definition
 * - Form data contract for creation and updates
 * - Controlled status union
 * - Predefined medical departments
 *
 * @module features/services/types
 */

export type ServiceStatus = "Active" | "Inactive";

export interface Service {
  id: string;
  name: string;
  department: string;
  price: number;
  status: ServiceStatus;
  createdAt?: string;
}

export interface ServiceFormData {
  name: string;
  department: string;
  price: number | string;
  status?: ServiceStatus;
}

export const DEPARTMENTS = [
  "General Medicine",
  "Dentistry",
  "Ophthalmology",
  "Radiology",
  "Physiotherapy",
  "Cardiology",
  "Dermatology",
  "Pathology",
  "ENT",
  "Nutrition",
] as const;

export type Department = typeof DEPARTMENTS[number];
