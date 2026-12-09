/**
 * @file clinical.ts
 * @description Enterprise TypeScript models and contracts for Clinical System (Lab & Diagnostics).
 *
 * Implements:
 * - Common Patient and Doctor entities
 * - Lab Test entities and ordering form contracts
 * - Lab Report entities and viewing contracts
 * - Upload Report entities and upload form contracts
 * - Imaging and Radiology study entities and imaging request contracts
 *
 * @module features/clinical/types
 */

export interface ClinicalPatient {
  id: string;
  name: string;
  avatar: string;
  gender?: string;
  age?: number;
}

export interface ClinicalDoctor {
  id: string;
  name: string;
  department?: string;
}

// -------------------------------------------------------------
// Lab Tests
// -------------------------------------------------------------

export type LabTestPriority = "Routine" | "Urgent";

export type LabTestStatus =
  | "Pending Collection"
  | "Sample Collected"
  | "In Progress"
  | "Completed";

export interface LabTest {
  id: string;
  testId: string; // e.g. #LT-3201
  patient: ClinicalPatient;
  testName: string; // e.g. Complete Blood Count (CBC)
  referredBy: string; // e.g. Dr. Michael Smith
  date: string; // e.g. 27 May 2025
  priority: LabTestPriority;
  status: LabTestStatus;
  clinicalNotes?: string;
}

export interface OrderLabTestFormData {
  patientId: string;
  practitionerId?: string;
  referredBy: string;
  testId?: string;
  testName: string;
  priority: LabTestPriority;
  date: string;
  clinicalNotes?: string;
}

// -------------------------------------------------------------
// Lab Reports
// -------------------------------------------------------------

export type ReportResult = "Normal" | "Abnormal" | "Critical";

export type ReportStatus = "Reviewed" | "Pending Review";

export type ReportCategory = "Pathology" | "Radiology" | "Cardiology";

export interface LabReport {
  id: string;
  reportId: string; // e.g. #RP-8801
  patient: ClinicalPatient;
  testName: string;
  reviewedBy: string;
  date: string;
  result: ReportResult;
  status: ReportStatus;
  category: ReportCategory;
  fileName?: string;
  fileSize?: string;
}

// -------------------------------------------------------------
// Upload Reports
// -------------------------------------------------------------

export type UploadedReportStatus = "Processing" | "Uploaded";

export interface UploadedReport {
  id: string;
  fileName: string;
  fileType: "pdf" | "image";
  patient: ClinicalPatient;
  category: ReportCategory;
  uploadedTime: string;
  status: UploadedReportStatus;
  result?: ReportResult;
  remarks?: string;
}

export interface UploadReportFormData {
  patientId: string;
  relatedTestId: string;
  category: ReportCategory;
  result: ReportResult;
  fileName?: string;
  file?: File;
  remarks?: string;
}

// -------------------------------------------------------------
// Imaging (Radiology)
// -------------------------------------------------------------

export type ImagingModality = "X-Ray" | "MRI" | "CT Scan" | "Ultrasound";

export type ImagingStatus = "Reported" | "Pending Review" | "Scheduled";

export interface ImagingStudy {
  id: string;
  studyId: string; // e.g. #IM-4501
  studyName: string; // e.g. Chest X-Ray - PA View
  modality: ImagingModality;
  patient: ClinicalPatient;
  referredBy: string;
  date: string;
  priority?: LabTestPriority;
  status: ImagingStatus;
  bodyArea: string;
  indication?: string;
  imageThumbnail?: string;
}

export interface RequestImagingFormData {
  patientId: string;
  referredBy: string;
  modality: ImagingModality;
  bodyArea: string;
  date: string;
  priority: LabTestPriority;
  indication?: string;
}
