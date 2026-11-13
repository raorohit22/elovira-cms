/**
 * @fileoverview Domain Types & Interfaces for Quality Management, Inspection & CAPA
 * @module modules/quality/quality.types
 */

export type InspectionReferenceType = 'PURCHASE_RECEIPT' | 'WORK_ORDER' | 'DELIVERY_NOTE' | 'STANDALONE';
export type InspectionStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';
export type ParameterType = 'NUMERIC' | 'PASS_FAIL' | 'TEXT';
export type TestResult = 'PASS' | 'FAIL';
export type NcrSeverity = 'MINOR' | 'MAJOR' | 'CRITICAL';
export type NcrDisposition = 'SCRAP' | 'REWORK' | 'RETURN_TO_VENDOR' | 'USE_AS_IS';
export type NcrStatus = 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'CLOSED';
export type CapaType = 'CORRECTIVE' | 'PREVENTIVE';
export type CapaStatus = 'OPEN' | 'IN_PROGRESS' | 'IMPLEMENTED' | 'VERIFIED';

export interface TemplateParameterRecord {
  id: string;
  tenantId: string;
  templateId: string;
  parameterName: string;
  parameterType: ParameterType;
  targetValue?: number | null;
  minTolerance?: number | null;
  maxTolerance?: number | null;
  acceptanceCriteria?: string | null;
  createdAt: Date;
}

export interface InspectionTemplateRecord {
  id: string;
  tenantId: string;
  templateCode: string;
  templateName: string;
  itemCategory?: string | null;
  parameters: TemplateParameterRecord[];
  createdAt: Date;
  updatedAt: Date;
}

export interface InspectionReadingRecord {
  id: string;
  tenantId: string;
  inspectionId: string;
  parameterId?: string | null;
  parameterName: string;
  readingValue?: number | null;
  testResult: TestResult;
  remarks?: string | null;
  createdAt: Date;
}

export interface QualityInspectionRecord {
  id: string;
  tenantId: string;
  inspectionCode: string;
  referenceType: InspectionReferenceType;
  referenceId?: string | null;
  itemId: string;
  lotNumber?: string | null;
  sampleSize: number;
  inspectedQty: number;
  status: InspectionStatus;
  inspectorId: string;
  inspectionDate: Date;
  remarks?: string | null;
  readings: InspectionReadingRecord[];
  createdAt: Date;
  updatedAt: Date;
}

export interface NonConformanceRecord {
  id: string;
  tenantId: string;
  ncrCode: string;
  inspectionId?: string | null;
  severity: NcrSeverity;
  description: string;
  defectiveQty: number;
  disposition: NcrDisposition;
  status: NcrStatus;
  rootCause?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CorrectiveActionRecord {
  id: string;
  tenantId: string;
  capaCode: string;
  ncrId: string;
  actionType: CapaType;
  rootCauseAnalysis: string;
  actionPlan: string;
  assignedTo: string;
  dueDate: Date;
  status: CapaStatus;
  verifiedBy?: string | null;
  verificationNotes?: string | null;
  createdAt: Date;
  updatedAt: Date;
}
