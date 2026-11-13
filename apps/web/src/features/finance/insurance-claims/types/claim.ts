/**
 * @file claim.ts
 * @description Enterprise TypeScript domain definitions for Insurance Claims.
 *
 * Defines models matching insurance-claims.html specifications:
 * - Claim status lifecycle (Submitted, Under Review, Approved, Rejected)
 * - Supported insurance providers and associated metadata
 * - Document attachments (invoices, medical reports)
 * - Claim timeline milestones and audit records
 *
 * @module features/finance/insurance-claims/types/claim
 */

export type ClaimStatus = "Submitted" | "Under Review" | "Approved" | "Rejected";

export type InsuranceProvider =
  | "BlueShield Health"
  | "MediCare Plus"
  | "SecureLife Insurance";

export interface ClaimPatient {
  id: string;
  name: string;
  avatar: string;
  email?: string;
  phone?: string;
}

export interface ClaimDocument {
  id: string;
  name: string;
  size: string;
  type: "pdf" | "image" | "doc";
  uploadedAt: string;
}

export interface ClaimTimelineStep {
  id: string;
  title: string;
  date: string;
  status: "completed" | "current" | "pending";
}

export interface InsuranceClaim {
  id: string;
  claimNumber: string; // e.g. "#CLM-9001"
  patient: ClaimPatient;
  insurer: InsuranceProvider;
  policyNumber: string; // e.g. "POL-448210"
  relatedInvoice: string; // e.g. "#INV-5521"
  amount: number; // e.g. 1240
  submittedOn: string; // e.g. "27 May 2025"
  status: ClaimStatus;
  diagnosis?: string;
  documents: ClaimDocument[];
  timeline: ClaimTimelineStep[];
}

export interface NewClaimFormData {
  patientId: string;
  relatedInvoice: string;
  insurer: InsuranceProvider;
  policyNumber: string;
  amount: string;
  diagnosis: string;
}

export interface InsuranceClaimsOverviewStats {
  submitted: number;
  underReview: number;
  approved: number;
  rejected: number;
  total: number;
}
