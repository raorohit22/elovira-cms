/**
 * @fileoverview Data Transfer Objects (DTOs) for Clinic Management System
 * @module modules/clinic/dtos/clinic.dtos
 * @description
 * Strongly typed validation schemas using class-validator and Swagger annotations.
 */

import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsNumber,
  IsBoolean,
  IsArray,
  ValidateNested,
  Min,
  Max,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  PatientGender,
  AppointmentStatus,
  QueuePriority,
  AllergenType,
  AllergySeverity,
  DiagnosisRanking,
  DiagnosisCertainty,
  PaymentMethod,
  DocumentCategory,
  TariffCategory,
} from '../clinic.types';

export class CreatePatientDto {
  @ApiProperty({ example: 'John' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: '1985-06-15' })
  @IsDateString()
  dateOfBirth: string;

  @ApiProperty({ enum: ['MALE', 'FEMALE', 'OTHER', 'UNKNOWN'] })
  @IsEnum(['MALE', 'FEMALE', 'OTHER', 'UNKNOWN'])
  gender: PatientGender;

  @ApiPropertyOptional({ example: 'O+' })
  @IsOptional()
  @IsString()
  bloodGroup?: string;

  @ApiProperty({ example: '+1-555-0199' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiPropertyOptional({ example: 'john.doe@example.com' })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional({ example: '123 Main St, Suite 4B' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: 'Springfield' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ example: 'Jane Doe' })
  @IsOptional()
  @IsString()
  emergencyContactName?: string;

  @ApiPropertyOptional({ example: '+1-555-0188' })
  @IsOptional()
  @IsString()
  emergencyContactPhone?: string;

  @ApiPropertyOptional({ example: 'Spouse' })
  @IsOptional()
  @IsString()
  emergencyContactRelation?: string;
}

export class CreateAppointmentDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  patientId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  practitionerId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  branchId?: string;

  @ApiPropertyOptional({ default: 'CONSULTATION' })
  @IsOptional()
  @IsString()
  appointmentType?: string;

  @ApiProperty({ example: '2026-10-19T09:00:00Z' })
  @IsDateString()
  startTime: string;

  @ApiPropertyOptional({ default: 15 })
  @IsOptional()
  @IsNumber()
  @Min(5)
  durationMinutes?: number;

  @ApiPropertyOptional({ example: 'Persistent fever and cough' })
  @IsOptional()
  @IsString()
  reason?: string;
}

export class CheckInQueueDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  patientId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  practitionerId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  appointmentId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  branchId?: string;

  @ApiPropertyOptional({ enum: ['NORMAL', 'URGENT', 'EMERGENCY'], default: 'NORMAL' })
  @IsOptional()
  @IsEnum(['NORMAL', 'URGENT', 'EMERGENCY'])
  priority?: QueuePriority;

  @ApiPropertyOptional({ example: 'Room 102' })
  @IsOptional()
  @IsString()
  roomNumber?: string;
}

export class CreateEncounterDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  patientId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  practitionerId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  appointmentId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  branchId?: string;

  @ApiPropertyOptional({ default: 'CONSULTATION' })
  @IsOptional()
  @IsString()
  encounterType?: string;

  @ApiProperty({ example: 'Severe headache and fatigue for 3 days' })
  @IsString()
  @IsNotEmpty()
  chiefComplaint: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  historyOfPresentIllness?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  examinationNotes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  assessmentNotes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  clinicalPlan?: string;
}

export class RecordVitalsDto {
  @ApiPropertyOptional({ example: 120 })
  @IsOptional()
  @IsNumber()
  @Min(40)
  @Max(300)
  bpSystolic?: number;

  @ApiPropertyOptional({ example: 80 })
  @IsOptional()
  @IsNumber()
  @Min(20)
  @Max(200)
  bpDiastolic?: number;

  @ApiPropertyOptional({ example: 72 })
  @IsOptional()
  @IsNumber()
  @Min(30)
  @Max(250)
  pulseRate?: number;

  @ApiPropertyOptional({ example: 37.1 })
  @IsOptional()
  @IsNumber()
  @Min(25.0)
  @Max(45.0)
  temperatureCelsius?: number;

  @ApiPropertyOptional({ example: 16 })
  @IsOptional()
  @IsNumber()
  @Min(5)
  @Max(80)
  respiratoryRate?: number;

  @ApiPropertyOptional({ example: 98.5 })
  @IsOptional()
  @IsNumber()
  @Min(50.0)
  @Max(100.0)
  spo2Percent?: number;

  @ApiPropertyOptional({ example: 175.0 })
  @IsOptional()
  @IsNumber()
  @Min(20.0)
  @Max(260.0)
  heightCm?: number;

  @ApiPropertyOptional({ example: 70.0 })
  @IsOptional()
  @IsNumber()
  @Min(1.0)
  @Max(500.0)
  weightKg?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class AddDiagnosisDto {
  @ApiProperty({ example: 'J06.9' })
  @IsString()
  @IsNotEmpty()
  icd10Code: string;

  @ApiProperty({ example: 'Acute upper respiratory infection, unspecified' })
  @IsString()
  @IsNotEmpty()
  diagnosisName: string;

  @ApiPropertyOptional({ enum: ['PRIMARY', 'SECONDARY'], default: 'PRIMARY' })
  @IsOptional()
  @IsEnum(['PRIMARY', 'SECONDARY'])
  ranking?: DiagnosisRanking;

  @ApiPropertyOptional({ enum: ['CONFIRMED', 'PRESUMED', 'RULE_OUT'], default: 'CONFIRMED' })
  @IsOptional()
  @IsEnum(['CONFIRMED', 'PRESUMED', 'RULE_OUT'])
  certainty?: DiagnosisCertainty;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class AddPrescriptionItemDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  medicationId: string;

  @ApiProperty({ example: 'Amoxicillin 500mg' })
  @IsString()
  @IsNotEmpty()
  medicationName: string;

  @ApiProperty({ example: '500' })
  @IsString()
  @IsNotEmpty()
  dosage: string;

  @ApiPropertyOptional({ default: 'mg' })
  @IsOptional()
  @IsString()
  doseUnit?: string;

  @ApiPropertyOptional({ default: 'ORAL' })
  @IsOptional()
  @IsString()
  route?: string;

  @ApiProperty({ example: 'TID (3 times daily)' })
  @IsString()
  @IsNotEmpty()
  frequency: string;

  @ApiProperty({ example: 7 })
  @IsNumber()
  @Min(1)
  durationDays: number;

  @ApiProperty({ example: 21 })
  @IsNumber()
  @Min(1)
  quantity: number;

  @ApiPropertyOptional({ example: 'Take after meals with plenty of water' })
  @IsOptional()
  @IsString()
  instructions?: string;
}

export class CreatePrescriptionDto {
  @ApiProperty({ type: [AddPrescriptionItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AddPrescriptionItemDto)
  items: AddPrescriptionItemDto[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreateLabOrderDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  testId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class EnterLabResultDto {
  @ApiProperty({ example: '14.2' })
  @IsString()
  @IsNotEmpty()
  resultValue: string;

  @ApiPropertyOptional({ example: 14.2 })
  @IsOptional()
  @IsNumber()
  resultNumeric?: number;

  @ApiPropertyOptional({ enum: ['NORMAL', 'ABNORMAL', 'CRITICAL', 'INCONCLUSIVE'] })
  @IsOptional()
  @IsEnum(['NORMAL', 'ABNORMAL', 'CRITICAL', 'INCONCLUSIVE'])
  resultInterpretation?: 'NORMAL' | 'ABNORMAL' | 'CRITICAL' | 'INCONCLUSIVE';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  resultNotes?: string;
}

export class DispenseMedicationDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  prescriptionItemId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  pharmacyItemId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  batchId?: string;

  @ApiProperty({ example: 21 })
  @IsNumber()
  @Min(1)
  dispensedQuantity: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class InvoiceLineItemDto {
  @ApiProperty({ example: 'CONSULTATION' })
  @IsString()
  @IsNotEmpty()
  itemType: string;

  @ApiProperty({ example: 'CONS-GEN' })
  @IsString()
  @IsNotEmpty()
  itemCode: string;

  @ApiProperty({ example: 'General Physician Consultation' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: 1 })
  @IsNumber()
  @Min(1)
  quantity: number;

  @ApiProperty({ example: 50.0 })
  @IsNumber()
  @Min(0)
  unitPrice: number;
}

export class CreateInvoiceDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  patientId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  encounterId?: string;

  @ApiProperty({ type: [InvoiceLineItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InvoiceLineItemDto)
  items: InvoiceLineItemDto[];

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  discountAmount?: number;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  taxAmount?: number;

  @ApiPropertyOptional({ example: 'IN' })
  @IsOptional()
  @IsString()
  countryCode?: string;

  @ApiPropertyOptional({ example: 'KA' })
  @IsOptional()
  @IsString()
  fromState?: string;

  @ApiPropertyOptional({ example: 'KA' })
  @IsOptional()
  @IsString()
  toState?: string;

  @ApiPropertyOptional({ example: '999311' })
  @IsOptional()
  @IsString()
  hsnSacCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  dueDate?: string;
}

export class RecordPaymentDto {
  @ApiProperty({ enum: ['CASH', 'CREDIT_CARD', 'DEBIT_CARD', 'MOBILE_MONEY', 'INSURANCE', 'UPI', 'OTHER'] })
  @IsEnum(['CASH', 'CREDIT_CARD', 'DEBIT_CARD', 'MOBILE_MONEY', 'INSURANCE', 'UPI', 'OTHER'])
  paymentMethod: PaymentMethod;

  @ApiProperty({ example: 50.0 })
  @IsNumber()
  @Min(0.01)
  amount: number;

  @ApiPropertyOptional({ example: 'TXN-9847123' })
  @IsOptional()
  @IsString()
  transactionReference?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreateFollowUpDto {
  @ApiProperty({ example: '2026-10-26' })
  @IsDateString()
  targetDate: string;

  @ApiProperty({ example: 'Review BP response to medication' })
  @IsString()
  @IsNotEmpty()
  reason: string;
}

export class CreateFormDefinitionDto {
  @ApiProperty({ example: 'CARDIO_INITIAL' })
  @IsString()
  @IsNotEmpty()
  formCode: string;

  @ApiProperty({ example: 'Cardiology Initial Assessment' })
  @IsString()
  @IsNotEmpty()
  formName: string;

  @ApiPropertyOptional({ default: 'CARDIOLOGY' })
  @IsOptional()
  @IsString()
  specialty?: string;

  @ApiProperty()
  schemaJson: Record<string, any>;
}

export class SubmitFormDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  formDefinitionId: string;

  @ApiProperty()
  answersJson: Record<string, any>;
}

export class UploadDocumentDto {
  @ApiProperty({ example: 'Chest_XRay_Report.pdf' })
  @IsString()
  @IsNotEmpty()
  documentName: string;

  @ApiProperty({ enum: ['CLINICAL_NOTE', 'LAB_SCAN', 'EXTERNAL_REFERRAL', 'ID_PROOF', 'CONSENT_FORM', 'PRESCRIPTION_SCAN', 'OTHER'], default: 'CLINICAL_NOTE' })
  @IsString()
  @IsNotEmpty()
  documentCategory: DocumentCategory;

  @ApiProperty({ example: 'application/pdf', default: 'application/pdf' })
  @IsString()
  @IsNotEmpty()
  mimeType: string;

  @ApiPropertyOptional({ example: 'enc_12345' })
  @IsOptional()
  @IsString()
  encounterId?: string;

  @ApiPropertyOptional({ example: 1048576 })
  @IsOptional()
  @IsNumber()
  fileSizeBytes?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  filePath?: string;
}

export class RecordPatientConsentDto {
  @ApiProperty({ example: 'TREATMENT_CONSENT' })
  @IsString()
  @IsNotEmpty()
  consentType: string;

  @ApiProperty({ default: true })
  @IsBoolean()
  granted: boolean;

  @ApiPropertyOptional({ example: 'Patient agreed to minor outpatient procedure.' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ example: '2027-10-19T00:00:00Z' })
  @IsOptional()
  @IsString()
  validUntil?: string;
}

export * from './clinic-crud.dtos';
