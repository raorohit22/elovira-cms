/**
 * @fileoverview Canonical CMS Domain Models & Interfaces
 * @module @elovira/shared-types/models
 */

import {
  Gender,
  BloodGroup,
  AppointmentStatus,
  QueueStatus,
  EncounterType,
  EncounterStatus,
  DiagnosisType,
  DocStatus,
  PaymentStatus,
  PaymentMethod,
} from './enums';

// ----------------------------------------------------------------------------
// 1. Tenancy & Organization Boundaries
// ----------------------------------------------------------------------------

export interface CanonicalTenant {
  id: string; // UUIDv4
  name: string; // "City Polyclinics Group"
  slug: string; // "city-polyclinics"
  plan: 'starter' | 'professional' | 'enterprise';
  isActive: boolean;
  currency: string; // ISO 4217, default "INR"
  timezone: string; // default "Asia/Kolkata"
  createdAt: string;
  updatedAt: string;
}

export interface CanonicalBranch {
  id: string; // UUIDv4
  tenantId: string;
  name: string; // "Downtown Branch"
  code: string; // "DT-01"
  phone?: string;
  email?: string;
  address?: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  isActive: boolean;
  createdAt: string;
}

export interface CanonicalUser {
  id: string; // UUIDv4
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  phone?: string;
  avatarUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserTenantMembership {
  tenantId: string;
  tenantName: string;
  tenantSlug: string;
  roles: string[];
  permissions: string[];
}

export interface AuthSession {
  user: CanonicalUser;
  activeTenant: UserTenantMembership;
  availableTenants: UserTenantMembership[];
  accessToken: string;
  expiresIn: number;
}

// ----------------------------------------------------------------------------
// 2. Patient Demographics & Master Patient Index (MPI)
// ----------------------------------------------------------------------------

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export interface PatientAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface CanonicalPatient {
  id: string; // UUIDv4
  tenantId: string;
  branchId?: string;
  mrn: string; // Medical Record Number (e.g. MRN-2026-00042)
  firstName: string;
  lastName: string;
  fullName: string;
  dob: string; // YYYY-MM-DD
  age?: number;
  gender: Gender;
  bloodGroup?: BloodGroup;
  phone: string;
  email?: string;
  nationalId?: string; // National Health ID / Aadhaar Hash
  abhaId?: string; // ABDM 14-digit Ayushman Bharat Health Account
  address?: PatientAddress;
  emergencyContact?: EmergencyContact;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PatientSummary {
  id: string;
  mrn: string;
  fullName: string;
  gender: Gender;
  dob: string;
  phone: string;
  bloodGroup?: BloodGroup;
}

// ----------------------------------------------------------------------------
// 3. Practitioners & Clinicians
// ----------------------------------------------------------------------------

export interface CanonicalPractitioner {
  id: string;
  tenantId: string;
  branchId?: string;
  userId?: string;
  firstName: string;
  lastName: string;
  fullName: string;
  specialty: string; // "Cardiology", "Pediatrics", "General Medicine"
  licenseNumber: string;
  phone: string;
  email: string;
  consultationFee: number;
  followUpFee: number;
  isAvailableForTelehealth: boolean;
  isActive: boolean;
}

// ----------------------------------------------------------------------------
// 4. Appointments & Live OPD Queue
// ----------------------------------------------------------------------------

export interface CanonicalAppointment {
  id: string;
  tenantId: string;
  branchId?: string;
  appointmentNumber: string; // e.g. APT-2026-00109
  patientId: string;
  practitionerId: string;
  slotStart: string; // ISO 8601 UTC
  slotEnd: string; // ISO 8601 UTC
  status: AppointmentStatus;
  type: EncounterType;
  chiefComplaint?: string;
  cancellationReason?: string;
  patient?: PatientSummary;
  practitioner?: CanonicalPractitioner;
  createdAt: string;
  updatedAt: string;
}

export interface CanonicalQueueEntry {
  id: string;
  tenantId: string;
  branchId?: string;
  tokenNumber: string; // Sequential token: e.g. OPD-042
  patientId: string;
  practitionerId?: string;
  appointmentId?: string;
  status: QueueStatus;
  enteredAt: string; // ISO 8601 UTC
  calledAt?: string;
  completedAt?: string;
  priority: 'ROUTINE' | 'URGENT' | 'EMERGENCY';
  patient?: PatientSummary;
}

// ----------------------------------------------------------------------------
// 5. Clinical Encounters, Vitals & Longitudinal EHR
// ----------------------------------------------------------------------------

export interface CanonicalVitals {
  id: string;
  tenantId: string;
  patientId: string;
  encounterId?: string;
  recordedAt: string;
  recordedByUserId: string;
  temperatureCelsius?: number;
  systolicBpMmHg?: number;
  diastolicBpMmHg?: number;
  heartRateBpm?: number;
  respiratoryRateBpm?: number;
  spo2Percent?: number;
  heightCm?: number;
  weightKg?: number;
  bmi?: number;
}

export interface SoapNote {
  subjective?: string; // Patient symptoms & chief complaint
  objective?: string; // Physical exam observations
  assessment?: string; // Clinical impressions
  plan?: string; // Treatment plan & next steps
}

export interface CanonicalEncounter {
  id: string;
  tenantId: string;
  branchId?: string;
  encounterNumber: string; // e.g. ENC-2026-00381
  patientId: string;
  practitionerId: string;
  appointmentId?: string;
  encounterType: EncounterType;
  status: EncounterStatus;
  startedAt: string;
  endedAt?: string;
  soapNote?: SoapNote;
  vitals?: CanonicalVitals;
  createdAt: string;
}

// ----------------------------------------------------------------------------
// 6. Diagnoses & Electronic Prescriptions
// ----------------------------------------------------------------------------

export interface CanonicalDiagnosis {
  id: string;
  tenantId: string;
  encounterId: string;
  patientId: string;
  icd10Code: string; // e.g. "I10", "E11.9"
  description: string; // "Essential (primary) hypertension"
  diagnosisType: DiagnosisType;
  isChronic: boolean;
  notes?: string;
  createdAt: string;
}

export interface PrescriptionItem {
  id: string;
  prescriptionId: string;
  medicationName: string;
  dosage: string; // "500 mg"
  dosageForm: 'TABLET' | 'CAPSULE' | 'SYRUP' | 'INJECTION' | 'CREAM' | 'DROPS' | 'INHALER';
  frequency: string; // "1-0-1 (After Food)"
  durationDays: number; // 5
  totalQuantity: number; // 10
  instructions?: string; // "Take with water"
}

export interface CanonicalPrescription {
  id: string;
  tenantId: string;
  prescriptionNumber: string; // e.g. RX-2026-00412
  encounterId: string;
  patientId: string;
  practitionerId: string;
  issuedAt: string;
  validUntil?: string;
  notes?: string;
  items: PrescriptionItem[];
}

// ----------------------------------------------------------------------------
// 7. Outpatient Laboratory & Diagnostics
// ----------------------------------------------------------------------------

export interface LabTestItem {
  id: string;
  orderId: string;
  testCode: string; // e.g. "CBC", "LIPID", "HBA1C"
  testName: string;
  price: number;
  status: 'PENDING' | 'SAMPLE_COLLECTED' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED';
  resultValue?: string;
  referenceRange?: string;
  unit?: string;
  isAbnormal?: boolean;
  resultNotes?: string;
}

export interface CanonicalLabOrder {
  id: string;
  tenantId: string;
  orderNumber: string; // e.g. LAB-2026-00084
  patientId: string;
  encounterId?: string;
  orderedByPractitionerId: string;
  status: 'ORDERED' | 'IN_PROGRESS' | 'PARTIAL' | 'COMPLETED' | 'CANCELLED';
  orderedAt: string;
  completedAt?: string;
  items: LabTestItem[];
}

// ----------------------------------------------------------------------------
// 8. Clinic Pharmacy & Dispensary
// ----------------------------------------------------------------------------

export interface PharmacyItemRecord {
  id: string;
  tenantId: string;
  sku: string;
  name: string; // "Paracetamol 500mg Tab"
  genericName?: string; // "Acetaminophen"
  category: string; // "Analgesics", "Antibiotics"
  dosageForm: string;
  unitOfMeasure: string; // "Strips", "Bottles"
  unitPrice: number;
  reorderLevel: number;
  totalStockQuantity: number;
  isActive: boolean;
}

export interface PharmacyBatchRecord {
  id: string;
  tenantId: string;
  itemId: string;
  batchNumber: string; // "B2409"
  expiryDate: string; // YYYY-MM-DD
  quantityInStock: number;
  purchaseCost: number;
  sellingPrice: number;
}

// ----------------------------------------------------------------------------
// 9. Billing, Tariffs & Cashier Shifts
// ----------------------------------------------------------------------------

export interface CanonicalInvoiceItem {
  id: string;
  itemType: 'CONSULTATION' | 'PROCEDURE' | 'MEDICATION' | 'LAB_TEST' | 'OTHER';
  itemId?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  taxAmount: number;
  lineTotal: number;
}

export interface CanonicalInvoicePayment {
  id: string;
  invoiceId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  referenceTransactionId?: string;
  paidAt: string;
  receivedByUserId: string;
}

export interface CanonicalInvoice {
  id: string;
  tenantId: string;
  branchId?: string;
  invoiceNumber: string; // e.g. INV-2026-01048
  patientId: string;
  encounterId?: string;
  docStatus: DocStatus; // 0: Draft, 1: Submitted, 2: Cancelled
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  grandTotal: number;
  paidAmount: number;
  balanceAmount: number;
  currency: string;
  paymentStatus: PaymentStatus;
  items: CanonicalInvoiceItem[];
  payments?: CanonicalInvoicePayment[];
  createdAt: string;
}

export interface ClinicTariffRecord {
  id: string;
  tenantId: string;
  code: string;
  name: string;
  category: 'CONSULTATION' | 'PROCEDURE' | 'INVESTIGATION' | 'ROOM';
  standardRate: number;
  taxPercentage: number;
  isActive: boolean;
}

// ----------------------------------------------------------------------------
// 10. Clinic Dashboard Metrics & Telemetry
// ----------------------------------------------------------------------------

export interface ClinicDashboardMetrics {
  totalPatientsRegistered: number;
  todayAppointmentsCount: number;
  todayCompletedConsultations: number;
  activeQueueWaitingCount: number;
  todayCollectionsTotal: number;
  outstandingReceivablesTotal: number;
}
