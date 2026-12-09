/**
 * @fileoverview Domain Types, Interfaces & Status Enums for Clinic Management System (CMS)
 * @module modules/clinic/clinic.types
 * @description
 * Strongly-typed domain models representing the 28 clinical modules:
 * - Patient demographics, identifiers, consents
 * - Appointments, schedules, queues & tokens
 * - Clinical encounters, longitudinal EHR, vitals, medical history, allergies, ICD-10 diagnoses
 * - Prescriptions, pharmacy item catalog, batch tracking, dispensing, stock movements
 * - Laboratory test catalog, specimen tracking, orders, result verification
 * - In-clinic procedures, service tariffs & packages, billing, invoicing, payment allocation
 * - Teleconsultations, clinical document metadata, dynamic form schemas & submissions, follow-ups
 *
 * @enterprise-standard HL7 FHIR R4 & OpenMRS / OpenHospital Aligned Domain Architecture
 */

// ============================================================================
// Enums & Primitive Value Objects
// ============================================================================

export type PatientGender = 'MALE' | 'FEMALE' | 'OTHER' | 'UNKNOWN';

export type AppointmentStatus =
  | 'SCHEDULED'
  | 'CONFIRMED'
  | 'CHECKED_IN'
  | 'IN_CONSULTATION'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'RESCHEDULED'
  | 'NO_SHOW';

export type QueueStatus =
  | 'WAITING'
  | 'CALLED'
  | 'IN_CONSULTATION'
  | 'COMPLETED'
  | 'SKIPPED'
  | 'CANCELLED';

export type QueuePriority = 'NORMAL' | 'URGENT' | 'EMERGENCY';

export type EncounterStatus = 'IN_PROGRESS' | 'FINALIZED' | 'AMENDED';

export type AllergenType = 'DRUG' | 'FOOD' | 'ENVIRONMENT' | 'OTHER';
export type AllergySeverity = 'MILD' | 'MODERATE' | 'SEVERE';
export type AllergyStatus = 'ACTIVE' | 'INACTIVE' | 'RESOLVED';

export type DiagnosisRanking = 'PRIMARY' | 'SECONDARY';
export type DiagnosisCertainty = 'CONFIRMED' | 'PRESUMED' | 'RULE_OUT';

export type PrescriptionStatus =
  | 'ISSUED'
  | 'PARTIALLY_DISPENSED'
  | 'DISPENSED'
  | 'CANCELLED';

export type PharmacyMovementType = 'RECEIPT' | 'DISPENSE' | 'ADJUSTMENT' | 'RETURN';

export type LabOrderStatus =
  | 'ORDERED'
  | 'SPECIMEN_COLLECTED'
  | 'PROCESSING'
  | 'RESULT_ENTERED'
  | 'VERIFIED'
  | 'CANCELLED';

export type LabInterpretation = 'NORMAL' | 'ABNORMAL' | 'CRITICAL' | 'INCONCLUSIVE';

export type ProcedureStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export type TariffCategory = 'CONSULTATION' | 'LABORATORY' | 'PROCEDURE' | 'PHARMACY' | 'PACKAGE';

export type InvoiceStatus = 'DRAFT' | 'UNPAID' | 'PARTIALLY_PAID' | 'PAID' | 'CANCELLED' | 'REFUNDED';

export type PaymentMethod =
  | 'CASH'
  | 'CREDIT_CARD'
  | 'DEBIT_CARD'
  | 'MOBILE_MONEY'
  | 'INSURANCE'
  | 'UPI'
  | 'OTHER';

export type DocumentCategory =
  | 'CLINICAL_NOTE'
  | 'LAB_SCAN'
  | 'EXTERNAL_REFERRAL'
  | 'ID_PROOF'
  | 'CONSENT_FORM'
  | 'PRESCRIPTION_SCAN'
  | 'OTHER';

export type FollowUpStatus = 'PENDING' | 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';

// ============================================================================
// Domain Entities & Persistence Records
// ============================================================================

export interface BranchRecord {
  id: string;
  tenantId: string;
  code: string;
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PractitionerRecord {
  id: string;
  tenantId: string;
  userId?: string;
  licenseNumber: string;
  firstName: string;
  lastName: string;
  specialty: string;
  phone?: string;
  email?: string;
  consultationFee: number;
  defaultBranchId?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PatientRecord {
  id: string;
  tenantId: string;
  mrn: string;
  nationalId?: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string; // YYYY-MM-DD
  gender: PatientGender;
  bloodGroup?: string;
  phone: string;
  email?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PatientConsentRecord {
  id: string;
  tenantId: string;
  patientId: string;
  consentType: string;
  granted: boolean;
  ipAddress?: string;
  notes?: string;
  validUntil?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface AppointmentRecord {
  id: string;
  tenantId: string;
  appointmentNumber: string;
  patientId: string;
  practitionerId: string;
  branchId: string;
  appointmentType: string;
  startTime: Date;
  endTime: Date;
  durationMinutes: number;
  status: AppointmentStatus;
  reason?: string;
  cancellationReason?: string;
  notes?: string;
  patientName?: string;
  doctorName?: string;
  doctorSpecialty?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface QueueEntryRecord {
  id: string;
  tenantId: string;
  tokenNumber: string;
  appointmentId?: string;
  patientId: string;
  practitionerId: string;
  branchId: string;
  status: QueueStatus;
  priority: QueuePriority;
  checkInTime: Date;
  calledTime?: Date;
  completedTime?: Date;
  roomNumber?: string;
  patientName?: string;
  patientPhone?: string;
  doctorName?: string;
  doctorSpecialty?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface EncounterRecord {
  id: string;
  tenantId: string;
  encounterNumber: string;
  patientId: string;
  practitionerId: string;
  appointmentId?: string;
  branchId: string;
  encounterType: string;
  startTime: Date;
  endTime?: Date;
  chiefComplaint: string;
  historyOfPresentIllness?: string;
  examinationNotes?: string;
  assessmentNotes?: string;
  clinicalPlan?: string;
  status: EncounterStatus;
  finalizedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ObservationRecord {
  id: string;
  tenantId: string;
  encounterId?: string;
  patientId: string;
  bpSystolic?: number;
  bpDiastolic?: number;
  pulseRate?: number;
  temperatureCelsius?: number;
  respiratoryRate?: number;
  spo2Percent?: number;
  heightCm?: number;
  weightKg?: number;
  bmi?: number;
  notes?: string;
  recordedAt: Date;
  createdAt: Date;
}

export interface MedicalHistoryRecord {
  id: string;
  tenantId: string;
  patientId: string;
  pastMedical?: string;
  pastSurgical?: string;
  familyHistory?: string;
  socialHistory?: string;
  smokingStatus?: string;
  alcoholUse?: string;
  chronicConditions?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AllergyRecord {
  id: string;
  tenantId: string;
  patientId: string;
  allergen: string;
  allergenType: AllergenType;
  severity: AllergySeverity;
  reaction: string;
  diagnosedDate?: string;
  status: AllergyStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface DiagnosisRecord {
  id: string;
  tenantId: string;
  encounterId: string;
  patientId: string;
  icd10Code: string;
  diagnosisName: string;
  ranking: DiagnosisRanking;
  certainty: DiagnosisCertainty;
  notes?: string;
  createdAt: Date;
}

export interface PrescriptionItemRecord {
  id: string;
  tenantId: string;
  prescriptionId: string;
  medicationId: string;
  medicationName: string;
  dosage: string;
  doseUnit: string;
  route: string;
  frequency: string;
  durationDays: number;
  quantity: number;
  instructions?: string;
  refillsAllowed: number;
  createdAt: Date;
}

export interface PrescriptionRecord {
  id: string;
  tenantId: string;
  prescriptionNumber: string;
  encounterId: string;
  patientId: string;
  practitionerId: string;
  status: PrescriptionStatus;
  notes?: string;
  items?: PrescriptionItemRecord[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PharmacyItemRecord {
  id: string;
  tenantId: string;
  itemCode: string;
  itemName: string;
  genericName?: string;
  dosageForm: string;
  strength?: string;
  uom: string;
  reorderLevel: number;
  currentStock: number;
  unitPrice: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PharmacyBatchRecord {
  id: string;
  tenantId: string;
  pharmacyItemId: string;
  batchNumber: string;
  expiryDate: string; // YYYY-MM-DD
  quantity: number;
  costPerUnit: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface PharmacyMovementRecord {
  id: string;
  tenantId: string;
  pharmacyItemId: string;
  batchId?: string;
  movementType: PharmacyMovementType;
  quantity: number;
  previousStock: number;
  newStock: number;
  referenceId?: string;
  notes?: string;
  createdAt: Date;
}

export interface LabTestRecord {
  id: string;
  tenantId: string;
  testCode: string;
  testName: string;
  category: string;
  specimenType: string;
  normalRangeMin?: number;
  normalRangeMax?: number;
  normalRangeText?: string;
  units?: string;
  price: number;
  turnaroundHours: number;
  isActive: boolean;
  createdAt: Date;
}

export interface LabOrderRecord {
  id: string;
  tenantId: string;
  orderNumber: string;
  encounterId: string;
  patientId: string;
  testId: string;
  practitionerId: string;
  status: LabOrderStatus;
  specimenCollectedAt?: Date;
  resultValue?: string;
  resultNumeric?: number;
  resultInterpretation?: LabInterpretation;
  resultNotes?: string;
  verifiedBy?: string;
  verifiedAt?: Date;
  testName?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProcedureRecord {
  id: string;
  tenantId: string;
  procedureCode: string;
  procedureName: string;
  encounterId: string;
  patientId: string;
  practitionerId: string;
  procedureDate: Date;
  notes?: string;
  status: ProcedureStatus;
  price: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TariffRecord {
  id: string;
  tenantId: string;
  code: string;
  name: string;
  category: TariffCategory;
  description?: string;
  price: number;
  isPackage: boolean;
  packageItems?: Record<string, any>;
  effectiveFrom: string;
  effectiveTo?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface InvoiceItemRecord {
  id: string;
  tenantId: string;
  invoiceId: string;
  itemType: string;
  itemCode: string;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  createdAt: Date;
}

export interface InvoicePaymentRecord {
  id: string;
  tenantId: string;
  invoiceId: string;
  paymentNumber: string;
  paymentMethod: PaymentMethod;
  amount: number;
  paymentDate: Date;
  transactionReference?: string;
  receiptNumber?: string;
  isRefund: boolean;
  notes?: string;
  createdAt: Date;
}

export interface InvoiceRecord {
  id: string;
  tenantId: string;
  invoiceNumber: string;
  patientId: string;
  patientName?: string;
  patientMrn?: string;
  encounterId?: string;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  status: InvoiceStatus;
  dueDate?: string;
  items?: InvoiceItemRecord[];
  payments?: InvoicePaymentRecord[];
  createdAt: Date;
  updatedAt: Date;
}

export interface TeleconsultationRecord {
  id: string;
  tenantId: string;
  appointmentId: string;
  patientId: string;
  practitionerId: string;
  meetingRoomId: string;
  joinUrl: string;
  sessionStatus: 'SCHEDULED' | 'WAITING' | 'CONNECTED' | 'COMPLETED' | 'DISCONNECTED';
  startedAt?: Date;
  endedAt?: Date;
  recordingUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DocumentRecord {
  id: string;
  tenantId: string;
  patientId: string;
  encounterId?: string;
  documentName: string;
  documentCategory: DocumentCategory;
  filePath: string;
  fileSizeBytes: number;
  mimeType: string;
  uploadedBy: string;
  createdAt: Date;
}

export interface FormDefinitionRecord {
  id: string;
  tenantId: string;
  formCode: string;
  formName: string;
  specialty: string;
  version: number;
  schemaJson: Record<string, any>;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface FormSubmissionRecord {
  id: string;
  tenantId: string;
  formDefinitionId: string;
  encounterId: string;
  patientId: string;
  versionSnapshot: number;
  answersJson: Record<string, any>;
  submittedBy: string;
  createdAt: Date;
}

export interface FollowUpRecord {
  id: string;
  tenantId: string;
  patientId: string;
  encounterId?: string;
  practitionerId: string;
  targetDate: string; // YYYY-MM-DD
  reason: string;
  status: FollowUpStatus;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface NotificationRecord {
  id: string;
  tenantId: string;
  recipientPhone?: string;
  recipientEmail?: string;
  notificationType: string;
  channel: 'SMS' | 'WHATSAPP' | 'EMAIL';
  messageBody: string;
  status: 'PENDING' | 'SENT' | 'FAILED';
  sentAt?: Date;
  createdAt: Date;
}

export interface TerminologyConceptRecord {
  id: string;
  tenantId: string;
  conceptCode: string;
  codeSystem: string;
  displayName: string;
  conceptClass: string;
  description?: string;
  isActive: boolean;
  createdAt: Date;
}

export interface ClinicDashboardMetrics {
  todayAppointmentsCount: number;
  waitingPatientsCount: number;
  activeConsultationsCount: number;
  completedConsultationsCount: number;
  todayRevenueAmount: number;
  outstandingInvoicesAmount: number;
  pendingLabOrdersCount: number;
  pendingFollowupsCount: number;
  timestamp: string;
}

export interface PatientEhrSummary {
  patient: PatientRecord;
  encountersCount: number;
  latestVitals?: ObservationRecord;
  allEncounters: EncounterRecord[];
  allPrescriptions: PrescriptionRecord[];
  allLabOrders: LabOrderRecord[];
  recentLabOrders?: LabOrderRecord[];
  billingSummary: {
    invoicesCount: number;
    outstandingBalance: number;
  };
}
