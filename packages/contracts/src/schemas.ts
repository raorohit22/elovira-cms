/**
 * @fileoverview Zod Validation Schemas and API Contracts for CMS
 * @module @elovira/contracts/schemas
 */

import { z } from 'zod';
import {
  Gender,
  BloodGroup,
  AppointmentStatus,
  QueueStatus,
  EncounterType,
  DiagnosisType,
  PaymentMethod,
} from '@elovira/shared-types';

// ============================================================================
// 1. Generic API Envelope Schemas
// ============================================================================

export const PaginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().optional(),
  sortBy: z.string().trim().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type PaginationQuery = z.infer<typeof PaginationQuerySchema>;

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  timestamp: string;
}

// ============================================================================
// 2. Authentication Contracts
// ============================================================================

export const LoginSchema = z.object({
  email: z.string().trim().email('Invalid email address format'),
  password: z.string().min(8, 'Password must contain at least 8 characters'),
});

export type LoginDto = z.infer<typeof LoginSchema>;

export const RefreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export type RefreshTokenDto = z.infer<typeof RefreshTokenSchema>;

export const SwitchTenantSchema = z.object({
  tenantId: z.string().min(1, 'Tenant ID is required'),
});

export type SwitchTenantDto = z.infer<typeof SwitchTenantSchema>;

export const ForgotPasswordSchema = z.object({
  email: z.string().trim().email('Invalid email address format'),
});

export type ForgotPasswordDto = z.infer<typeof ForgotPasswordSchema>;

// ============================================================================
// 3. Patient Registration Contracts
// ============================================================================

export const EmergencyContactSchema = z.object({
  name: z.string().trim().min(2, 'Contact name must be at least 2 characters'),
  relationship: z.string().trim().min(2, 'Relationship is required'),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[1-9]\d{7,14}$/, 'Invalid phone number format'),
});

export const PatientAddressSchema = z.object({
  line1: z.string().trim().min(3, 'Address line 1 is required'),
  line2: z.string().trim().optional(),
  city: z.string().trim().min(2, 'City is required'),
  state: z.string().trim().min(2, 'State is required'),
  postalCode: z.string().trim().min(3, 'Postal code is required'),
  country: z.string().trim().default('India'),
});

export const CreatePatientSchema = z.object({
  branchId: z.string().uuid().optional(),
  firstName: z.string().trim().min(2, 'First name must be at least 2 characters').max(50),
  lastName: z.string().trim().min(1, 'Last name must be at least 1 character').max(50),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'DOB must be in YYYY-MM-DD format'),
  gender: z.nativeEnum(Gender),
  bloodGroup: z.nativeEnum(BloodGroup).optional(),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[1-9]\d{7,14}$/, 'Valid phone number is required'),
  email: z.string().trim().email('Invalid email address').optional().or(z.literal('')),
  nationalId: z.string().trim().optional(),
  abhaId: z.string().trim().optional(),
  address: PatientAddressSchema.optional(),
  emergencyContact: EmergencyContactSchema.optional(),
});

export type CreatePatientDto = z.infer<typeof CreatePatientSchema>;

export const UpdatePatientSchema = CreatePatientSchema.partial();
export type UpdatePatientDto = z.infer<typeof UpdatePatientSchema>;

// ============================================================================
// 4. Appointments & OPD Queue Contracts
// ============================================================================

export const BookAppointmentSchema = z.object({
  patientId: z.string().uuid('Valid patient ID is required'),
  practitionerId: z.string().uuid('Valid practitioner ID is required'),
  branchId: z.string().uuid().optional(),
  slotStart: z.string().datetime('Slot start must be an ISO 8601 UTC datetime'),
  slotEnd: z.string().datetime('Slot end must be an ISO 8601 UTC datetime'),
  type: z.nativeEnum(EncounterType).default(EncounterType.AMBULATORY),
  chiefComplaint: z.string().trim().max(500).optional(),
});

export type BookAppointmentDto = z.infer<typeof BookAppointmentSchema>;

export const UpdateAppointmentStatusSchema = z.object({
  status: z.nativeEnum(AppointmentStatus),
  cancellationReason: z.string().trim().max(255).optional(),
});

export type UpdateAppointmentStatusDto = z.infer<typeof UpdateAppointmentStatusSchema>;

export const CreateQueueEntrySchema = z.object({
  patientId: z.string().uuid('Valid patient ID is required'),
  practitionerId: z.string().uuid().optional(),
  appointmentId: z.string().uuid().optional(),
  branchId: z.string().uuid().optional(),
  priority: z.enum(['ROUTINE', 'URGENT', 'EMERGENCY']).default('ROUTINE'),
});

export type CreateQueueEntryDto = z.infer<typeof CreateQueueEntrySchema>;

export const UpdateQueueStatusSchema = z.object({
  status: z.nativeEnum(QueueStatus),
});

export type UpdateQueueStatusDto = z.infer<typeof UpdateQueueStatusSchema>;

// ============================================================================
// 5. Clinical Encounter & Vitals Contracts
// ============================================================================

export const RecordVitalsSchema = z.object({
  patientId: z.string().uuid('Valid patient ID is required'),
  encounterId: z.string().uuid().optional(),
  temperatureCelsius: z.number().min(30).max(45).optional(),
  systolicBpMmHg: z.number().int().min(50).max(250).optional(),
  diastolicBpMmHg: z.number().int().min(30).max(150).optional(),
  heartRateBpm: z.number().int().min(30).max(250).optional(),
  respiratoryRateBpm: z.number().int().min(5).max(60).optional(),
  spo2Percent: z.number().min(50).max(100).optional(),
  heightCm: z.number().min(30).max(250).optional(),
  weightKg: z.number().min(1).max(350).optional(),
});

export type RecordVitalsDto = z.infer<typeof RecordVitalsSchema>;

export const SoapNoteSchema = z.object({
  subjective: z.string().max(4000).optional(),
  objective: z.string().max(4000).optional(),
  assessment: z.string().max(4000).optional(),
  plan: z.string().max(4000).optional(),
});

export const StartEncounterSchema = z.object({
  patientId: z.string().uuid('Valid patient ID is required'),
  practitionerId: z.string().uuid('Valid practitioner ID is required'),
  appointmentId: z.string().uuid().optional(),
  branchId: z.string().uuid().optional(),
  encounterType: z.nativeEnum(EncounterType).default(EncounterType.AMBULATORY),
});

export type StartEncounterDto = z.infer<typeof StartEncounterSchema>;

export const FinishEncounterSchema = z.object({
  soapNote: SoapNoteSchema.optional(),
});

export type FinishEncounterDto = z.infer<typeof FinishEncounterSchema>;

// ============================================================================
// 6. Diagnoses & Electronic Prescriptions Contracts
// ============================================================================

export const AddDiagnosisSchema = z.object({
  patientId: z.string().uuid(),
  encounterId: z.string().uuid(),
  icd10Code: z.string().trim().min(1).max(20),
  description: z.string().trim().min(2).max(255),
  diagnosisType: z.nativeEnum(DiagnosisType).default(DiagnosisType.PRIMARY),
  isChronic: z.boolean().default(false),
  notes: z.string().max(1000).optional(),
});

export type AddDiagnosisDto = z.infer<typeof AddDiagnosisSchema>;

export const PrescriptionItemSchema = z.object({
  medicationName: z.string().trim().min(2).max(255),
  dosage: z.string().trim().min(1).max(50),
  dosageForm: z.enum(['TABLET', 'CAPSULE', 'SYRUP', 'INJECTION', 'CREAM', 'DROPS', 'INHALER']),
  frequency: z.string().trim().min(1).max(50),
  durationDays: z.number().int().min(1).max(365),
  totalQuantity: z.number().int().min(1),
  instructions: z.string().max(255).optional(),
});

export const CreatePrescriptionSchema = z.object({
  encounterId: z.string().uuid(),
  patientId: z.string().uuid(),
  practitionerId: z.string().uuid(),
  notes: z.string().max(1000).optional(),
  validUntil: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  items: z
    .array(PrescriptionItemSchema)
    .min(1, 'Prescription must contain at least one medication item'),
});

export type CreatePrescriptionDto = z.infer<typeof CreatePrescriptionSchema>;

// ============================================================================
// 7. Clinic Invoicing & Billing Contracts
// ============================================================================

export const InvoiceItemSchema = z.object({
  itemType: z.enum(['CONSULTATION', 'PROCEDURE', 'MEDICATION', 'LAB_TEST', 'OTHER']),
  itemId: z.string().uuid().optional(),
  description: z.string().trim().min(2).max(255),
  quantity: z.number().min(1).default(1),
  unitPrice: z.number().min(0),
  discountAmount: z.number().min(0).default(0),
  taxAmount: z.number().min(0).default(0),
});

export const CreateInvoiceSchema = z.object({
  patientId: z.string().uuid('Valid patient ID is required'),
  encounterId: z.string().uuid().optional(),
  branchId: z.string().uuid().optional(),
  currency: z.string().length(3).default('INR'),
  items: z.array(InvoiceItemSchema).min(1, 'Invoice must contain at least one line item'),
});

export type CreateInvoiceDto = z.infer<typeof CreateInvoiceSchema>;

export const RecordPaymentSchema = z.object({
  invoiceId: z.string().uuid('Valid invoice ID is required'),
  amount: z.number().positive('Payment amount must be greater than zero'),
  paymentMethod: z.nativeEnum(PaymentMethod),
  referenceTransactionId: z.string().trim().max(100).optional(),
});

export type RecordPaymentDto = z.infer<typeof RecordPaymentSchema>;
