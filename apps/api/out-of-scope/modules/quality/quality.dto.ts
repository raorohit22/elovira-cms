/**
 * @fileoverview Data Transfer Objects for Quality Management
 * @module modules/quality/quality.dto
 */

import {
  InspectionReferenceType,
  ParameterType,
  TestResult,
  NcrSeverity,
  NcrDisposition,
  CapaType,
} from './quality.types';

export interface TemplateParameterItemDto {
  parameterName: string;
  parameterType: ParameterType;
  targetValue?: number;
  minTolerance?: number;
  maxTolerance?: number;
  acceptanceCriteria?: string;
}

export interface CreateInspectionTemplateDto {
  templateCode: string;
  templateName: string;
  itemCategory?: string;
  parameters: TemplateParameterItemDto[];
}

export interface CreateInspectionDto {
  inspectionCode: string;
  referenceType: InspectionReferenceType;
  referenceId?: string;
  itemId: string;
  templateId?: string;
  lotNumber?: string;
  sampleSize?: number;
  inspectedQty?: number;
  inspectorId: string;
  inspectionDate?: string;
}

export interface ReadingItemDto {
  parameterId?: string;
  parameterName: string;
  readingValue?: number;
  testResult?: TestResult;
  remarks?: string;
}

export interface SubmitReadingsDto {
  readings: ReadingItemDto[];
  overallRemarks?: string;
}

export interface CreateNcrDto {
  ncrCode: string;
  inspectionId?: string;
  severity: NcrSeverity;
  description: string;
  defectiveQty: number;
  disposition?: NcrDisposition;
  rootCause?: string;
}

export interface CreateCapaDto {
  capaCode: string;
  ncrId: string;
  actionType: CapaType;
  rootCauseAnalysis: string;
  actionPlan: string;
  assignedTo: string;
  dueDate: string;
}

export interface VerifyCapaDto {
  verifiedBy: string;
  verificationNotes: string;
}
