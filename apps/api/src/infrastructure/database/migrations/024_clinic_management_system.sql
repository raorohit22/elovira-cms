-- ============================================================================
-- Migration 024: Enterprise Clinic Management System (CMS) Complete Relational Schema
-- ============================================================================
-- Outpatient Clinic Management System covering all 28 Business Modules:
-- 1. Clinic Dashboard
-- 2. Patient Registration
-- 3. Patient Search & Directory
-- 4. Appointment Management
-- 5. Queue & Token Management
-- 6. Doctor & Practitioner Management
-- 7. Clinical Encounters
-- 8. Electronic Health Records (EHR)
-- 9. Vitals & Observations
-- 10. Medical History & Allergies
-- 11. Diagnosis Management (ICD-10)
-- 12. Prescription Management
-- 13. Laboratory Management (Orders & Results)
-- 14. Pharmacy & Medication Stock Movements
-- 15. In-Clinic Minor Procedures
-- 16. Billing, Invoicing & Payments
-- 17. Service Catalogue & Tariffs
-- 18. Teleconsultations
-- 19. Patient Portal Access
-- 20. Clinic Communications & Reminders
-- 21. Documents & Attachments
-- 22. Clinical Forms & JSON Schema Templates
-- 23. Follow-up Management
-- 24. Clinic Staff Access & Roles
-- 25. Multi-Clinic Branch Management
-- 26. Reports & Operational Analytics
-- 27. Audit & Patient Consents
-- 28. Terminology Concepts & Configuration
--
-- Guaranteed Security: 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY
-- ============================================================================

-- 1. Multi-Clinic Branches & Locations
CREATE TABLE IF NOT EXISTS cln_branches (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  code VARCHAR(32) NOT NULL,
  name VARCHAR(255) NOT NULL,
  address TEXT,
  phone VARCHAR(64),
  email VARCHAR(128),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cln_branches_tenant_code UNIQUE (tenant_id, code)
);

-- 2. Doctor & Practitioner Management
CREATE TABLE IF NOT EXISTS cln_practitioners (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  user_id VARCHAR(64),
  license_number VARCHAR(64) NOT NULL,
  first_name VARCHAR(128) NOT NULL,
  last_name VARCHAR(128) NOT NULL,
  specialty VARCHAR(128) NOT NULL,
  phone VARCHAR(64),
  email VARCHAR(128),
  consultation_fee NUMERIC(14,4) NOT NULL DEFAULT 0.0000,
  default_branch_id VARCHAR(64) REFERENCES cln_branches(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cln_practitioners_license UNIQUE (tenant_id, license_number)
);

-- 3. Practitioner Schedules (Working Hours & Room Allocation)
CREATE TABLE IF NOT EXISTS cln_practitioner_schedules (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  practitioner_id VARCHAR(64) NOT NULL REFERENCES cln_practitioners(id) ON DELETE CASCADE,
  branch_id VARCHAR(64) NOT NULL REFERENCES cln_branches(id) ON DELETE CASCADE,
  day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  slot_duration_minutes INT NOT NULL DEFAULT 15 CHECK (slot_duration_minutes > 0),
  is_available BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. Patient Registration & Master Demographics
CREATE TABLE IF NOT EXISTS cln_patients (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  mrn VARCHAR(64) NOT NULL,
  national_id VARCHAR(64),
  first_name VARCHAR(128) NOT NULL,
  last_name VARCHAR(128) NOT NULL,
  date_of_birth DATE NOT NULL,
  gender VARCHAR(16) NOT NULL CHECK (gender IN ('MALE', 'FEMALE', 'OTHER', 'UNKNOWN')),
  blood_group VARCHAR(8),
  phone VARCHAR(64) NOT NULL,
  email VARCHAR(128),
  address TEXT,
  city VARCHAR(128),
  postal_code VARCHAR(32),
  emergency_contact_name VARCHAR(128),
  emergency_contact_phone VARCHAR(64),
  emergency_contact_relation VARCHAR(64),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cln_patients_mrn UNIQUE (tenant_id, mrn)
);

-- 5. Patient Consents & Privacy Directives
CREATE TABLE IF NOT EXISTS cln_patient_consents (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE CASCADE,
  consent_type VARCHAR(64) NOT NULL,
  granted BOOLEAN NOT NULL DEFAULT true,
  ip_address VARCHAR(45),
  notes TEXT,
  valid_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6. Appointment Management
CREATE TABLE IF NOT EXISTS cln_appointments (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  appointment_number VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE RESTRICT,
  practitioner_id VARCHAR(64) NOT NULL REFERENCES cln_practitioners(id) ON DELETE RESTRICT,
  branch_id VARCHAR(64) NOT NULL REFERENCES cln_branches(id) ON DELETE RESTRICT,
  appointment_type VARCHAR(64) NOT NULL DEFAULT 'CONSULTATION',
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  duration_minutes INT NOT NULL DEFAULT 15,
  status VARCHAR(32) NOT NULL DEFAULT 'SCHEDULED' CHECK (status IN ('SCHEDULED', 'CONFIRMED', 'CHECKED_IN', 'IN_CONSULTATION', 'COMPLETED', 'CANCELLED', 'RESCHEDULED', 'NO_SHOW')),
  reason TEXT,
  cancellation_reason TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cln_appointments_number UNIQUE (tenant_id, appointment_number)
);

-- 7. Queue & Token Management (Reception Check-In)
CREATE TABLE IF NOT EXISTS cln_queue_entries (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  token_number VARCHAR(32) NOT NULL,
  appointment_id VARCHAR(64) REFERENCES cln_appointments(id) ON DELETE SET NULL,
  patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE RESTRICT,
  practitioner_id VARCHAR(64) NOT NULL REFERENCES cln_practitioners(id) ON DELETE RESTRICT,
  branch_id VARCHAR(64) NOT NULL REFERENCES cln_branches(id) ON DELETE RESTRICT,
  status VARCHAR(32) NOT NULL DEFAULT 'WAITING' CHECK (status IN ('WAITING', 'CALLED', 'IN_CONSULTATION', 'COMPLETED', 'SKIPPED', 'CANCELLED')),
  priority VARCHAR(16) NOT NULL DEFAULT 'NORMAL' CHECK (priority IN ('NORMAL', 'URGENT', 'EMERGENCY')),
  check_in_time TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  called_time TIMESTAMPTZ,
  completed_time TIMESTAMPTZ,
  room_number VARCHAR(32),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 8. Clinical Encounters (Consultation Session)
CREATE TABLE IF NOT EXISTS cln_encounters (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  encounter_number VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE RESTRICT,
  practitioner_id VARCHAR(64) NOT NULL REFERENCES cln_practitioners(id) ON DELETE RESTRICT,
  appointment_id VARCHAR(64) REFERENCES cln_appointments(id) ON DELETE SET NULL,
  branch_id VARCHAR(64) NOT NULL REFERENCES cln_branches(id) ON DELETE RESTRICT,
  encounter_type VARCHAR(64) NOT NULL DEFAULT 'INITIAL_CONSULT',
  start_time TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  end_time TIMESTAMPTZ,
  chief_complaint TEXT NOT NULL,
  history_of_present_illness TEXT,
  examination_notes TEXT,
  assessment_notes TEXT,
  clinical_plan TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'IN_PROGRESS' CHECK (status IN ('IN_PROGRESS', 'FINALIZED', 'AMENDED')),
  finalized_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cln_encounters_number UNIQUE (tenant_id, encounter_number)
);

-- 9. Vitals & Clinical Observations
CREATE TABLE IF NOT EXISTS cln_observations (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  encounter_id VARCHAR(64) REFERENCES cln_encounters(id) ON DELETE CASCADE,
  patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE CASCADE,
  bp_systolic INT CHECK (bp_systolic BETWEEN 40 AND 300),
  bp_diastolic INT CHECK (bp_diastolic BETWEEN 20 AND 200),
  pulse_rate INT CHECK (pulse_rate BETWEEN 30 AND 250),
  temperature_celsius NUMERIC(5,2) CHECK (temperature_celsius BETWEEN 25.00 AND 45.00),
  respiratory_rate INT CHECK (respiratory_rate BETWEEN 5 AND 80),
  spo2_percent NUMERIC(5,2) CHECK (spo2_percent BETWEEN 50.00 AND 100.00),
  height_cm NUMERIC(5,2) CHECK (height_cm BETWEEN 20.00 AND 260.00),
  weight_kg NUMERIC(6,2) CHECK (weight_kg BETWEEN 1.00 AND 500.00),
  bmi NUMERIC(5,2),
  notes TEXT,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 10. Medical History & Anamnesis
CREATE TABLE IF NOT EXISTS cln_medical_histories (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE CASCADE,
  past_medical TEXT,
  past_surgical TEXT,
  family_history TEXT,
  social_history TEXT,
  smoking_status VARCHAR(32) DEFAULT 'NON_SMOKER',
  alcohol_use VARCHAR(32) DEFAULT 'NONE',
  chronic_conditions TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cln_medical_history_patient UNIQUE (tenant_id, patient_id)
);

-- 11. Patient Allergies
CREATE TABLE IF NOT EXISTS cln_allergies (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE CASCADE,
  allergen VARCHAR(128) NOT NULL,
  allergen_type VARCHAR(32) NOT NULL DEFAULT 'DRUG' CHECK (allergen_type IN ('DRUG', 'FOOD', 'ENVIRONMENT', 'OTHER')),
  severity VARCHAR(16) NOT NULL DEFAULT 'MODERATE' CHECK (severity IN ('MILD', 'MODERATE', 'SEVERE')),
  reaction VARCHAR(255) NOT NULL,
  diagnosed_date DATE,
  status VARCHAR(16) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'RESOLVED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 12. Diagnosis Management (ICD-10 Encoded)
CREATE TABLE IF NOT EXISTS cln_diagnoses (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  encounter_id VARCHAR(64) NOT NULL REFERENCES cln_encounters(id) ON DELETE CASCADE,
  patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE CASCADE,
  icd10_code VARCHAR(32) NOT NULL,
  diagnosis_name VARCHAR(255) NOT NULL,
  ranking VARCHAR(16) NOT NULL DEFAULT 'PRIMARY' CHECK (ranking IN ('PRIMARY', 'SECONDARY')),
  certainty VARCHAR(16) NOT NULL DEFAULT 'CONFIRMED' CHECK (certainty IN ('CONFIRMED', 'PRESUMED', 'RULE_OUT')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 13. Prescriptions Header
CREATE TABLE IF NOT EXISTS cln_prescriptions (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  prescription_number VARCHAR(64) NOT NULL,
  encounter_id VARCHAR(64) NOT NULL REFERENCES cln_encounters(id) ON DELETE CASCADE,
  patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE RESTRICT,
  practitioner_id VARCHAR(64) NOT NULL REFERENCES cln_practitioners(id) ON DELETE RESTRICT,
  status VARCHAR(32) NOT NULL DEFAULT 'ISSUED' CHECK (status IN ('ISSUED', 'PARTIALLY_DISPENSED', 'DISPENSED', 'CANCELLED')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cln_prescriptions_number UNIQUE (tenant_id, prescription_number)
);

-- 14. Prescription Line Items
CREATE TABLE IF NOT EXISTS cln_prescription_items (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  prescription_id VARCHAR(64) NOT NULL REFERENCES cln_prescriptions(id) ON DELETE CASCADE,
  medication_id VARCHAR(64) NOT NULL,
  medication_name VARCHAR(255) NOT NULL,
  dosage VARCHAR(64) NOT NULL,
  dose_unit VARCHAR(32) NOT NULL DEFAULT 'mg',
  route VARCHAR(32) NOT NULL DEFAULT 'ORAL',
  frequency VARCHAR(64) NOT NULL,
  duration_days INT NOT NULL CHECK (duration_days > 0),
  quantity NUMERIC(10,2) NOT NULL CHECK (quantity > 0),
  instructions TEXT,
  refills_allowed INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 15. Pharmacy Medication Catalogue
CREATE TABLE IF NOT EXISTS cln_pharmacy_items (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  item_code VARCHAR(64) NOT NULL,
  item_name VARCHAR(255) NOT NULL,
  generic_name VARCHAR(255),
  dosage_form VARCHAR(64) NOT NULL DEFAULT 'TABLET',
  strength VARCHAR(64),
  uom VARCHAR(32) NOT NULL DEFAULT 'PCS',
  reorder_level NUMERIC(10,2) NOT NULL DEFAULT 10.00,
  current_stock NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  unit_price NUMERIC(14,4) NOT NULL DEFAULT 0.0000,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cln_pharmacy_item_code UNIQUE (tenant_id, item_code)
);

-- 16. Pharmacy Batches (Lot Tracking & Expiry)
CREATE TABLE IF NOT EXISTS cln_pharmacy_batches (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  pharmacy_item_id VARCHAR(64) NOT NULL REFERENCES cln_pharmacy_items(id) ON DELETE CASCADE,
  batch_number VARCHAR(64) NOT NULL,
  expiry_date DATE NOT NULL,
  quantity NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (quantity >= 0),
  cost_per_unit NUMERIC(14,4) NOT NULL DEFAULT 0.0000,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cln_pharmacy_batch UNIQUE (tenant_id, pharmacy_item_id, batch_number)
);

-- 17. Pharmacy Stock Movements Ledger
CREATE TABLE IF NOT EXISTS cln_pharmacy_movements (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  pharmacy_item_id VARCHAR(64) NOT NULL REFERENCES cln_pharmacy_items(id) ON DELETE RESTRICT,
  batch_id VARCHAR(64) REFERENCES cln_pharmacy_batches(id) ON DELETE SET NULL,
  movement_type VARCHAR(32) NOT NULL CHECK (movement_type IN ('RECEIPT', 'DISPENSE', 'ADJUSTMENT', 'RETURN')),
  quantity NUMERIC(10,2) NOT NULL,
  previous_stock NUMERIC(10,2) NOT NULL,
  new_stock NUMERIC(10,2) NOT NULL,
  reference_id VARCHAR(64),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 18. Pharmacy Dispensing Records
CREATE TABLE IF NOT EXISTS cln_pharmacy_dispenses (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  prescription_item_id VARCHAR(64) NOT NULL REFERENCES cln_prescription_items(id) ON DELETE RESTRICT,
  pharmacy_item_id VARCHAR(64) NOT NULL REFERENCES cln_pharmacy_items(id) ON DELETE RESTRICT,
  batch_id VARCHAR(64) REFERENCES cln_pharmacy_batches(id) ON DELETE SET NULL,
  dispensed_quantity NUMERIC(10,2) NOT NULL CHECK (dispensed_quantity > 0),
  dispensed_by VARCHAR(64) NOT NULL,
  dispensed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  notes TEXT
);

-- 19. Diagnostic Laboratory Test Catalogue
CREATE TABLE IF NOT EXISTS cln_lab_tests (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  test_code VARCHAR(32) NOT NULL,
  test_name VARCHAR(255) NOT NULL,
  category VARCHAR(64) NOT NULL DEFAULT 'HEMATOLOGY',
  specimen_type VARCHAR(64) NOT NULL DEFAULT 'BLOOD',
  normal_range_min NUMERIC(10,4),
  normal_range_max NUMERIC(10,4),
  normal_range_text TEXT,
  units VARCHAR(32),
  price NUMERIC(14,4) NOT NULL DEFAULT 0.0000,
  turnaround_hours INT NOT NULL DEFAULT 24,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cln_lab_test_code UNIQUE (tenant_id, test_code)
);

-- 20. Laboratory Orders & Results
CREATE TABLE IF NOT EXISTS cln_lab_orders (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  order_number VARCHAR(64) NOT NULL,
  encounter_id VARCHAR(64) NOT NULL REFERENCES cln_encounters(id) ON DELETE CASCADE,
  patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE RESTRICT,
  test_id VARCHAR(64) NOT NULL REFERENCES cln_lab_tests(id) ON DELETE RESTRICT,
  practitioner_id VARCHAR(64) NOT NULL REFERENCES cln_practitioners(id) ON DELETE RESTRICT,
  status VARCHAR(32) NOT NULL DEFAULT 'ORDERED' CHECK (status IN ('ORDERED', 'SPECIMEN_COLLECTED', 'PROCESSING', 'RESULT_ENTERED', 'VERIFIED', 'CANCELLED')),
  specimen_collected_at TIMESTAMPTZ,
  result_value TEXT,
  result_numeric NUMERIC(10,4),
  result_interpretation VARCHAR(32) CHECK (result_interpretation IN ('NORMAL', 'ABNORMAL', 'CRITICAL', 'INCONCLUSIVE')),
  result_notes TEXT,
  verified_by VARCHAR(64),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cln_lab_order_number UNIQUE (tenant_id, order_number)
);

-- 21. In-Clinic Minor Procedures
CREATE TABLE IF NOT EXISTS cln_procedures (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  procedure_code VARCHAR(32) NOT NULL,
  procedure_name VARCHAR(255) NOT NULL,
  encounter_id VARCHAR(64) NOT NULL REFERENCES cln_encounters(id) ON DELETE CASCADE,
  patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE RESTRICT,
  practitioner_id VARCHAR(64) NOT NULL REFERENCES cln_practitioners(id) ON DELETE RESTRICT,
  procedure_date TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  notes TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'COMPLETED' CHECK (status IN ('SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
  price NUMERIC(14,4) NOT NULL DEFAULT 0.0000,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 22. Service Catalogue & Pricing Tariffs
CREATE TABLE IF NOT EXISTS cln_tariffs (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  code VARCHAR(32) NOT NULL,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(64) NOT NULL DEFAULT 'CONSULTATION' CHECK (category IN ('CONSULTATION', 'LABORATORY', 'PROCEDURE', 'PHARMACY', 'PACKAGE')),
  description TEXT,
  price NUMERIC(14,4) NOT NULL DEFAULT 0.0000,
  is_package BOOLEAN NOT NULL DEFAULT false,
  package_items JSONB,
  effective_from DATE NOT NULL DEFAULT CURRENT_DATE,
  effective_to DATE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cln_tariffs_code UNIQUE (tenant_id, code)
);

-- 23. Clinic Billing & Invoices
CREATE TABLE IF NOT EXISTS cln_invoices (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  invoice_number VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE RESTRICT,
  encounter_id VARCHAR(64) REFERENCES cln_encounters(id) ON DELETE SET NULL,
  subtotal NUMERIC(14,4) NOT NULL DEFAULT 0.0000,
  discount_amount NUMERIC(14,4) NOT NULL DEFAULT 0.0000,
  tax_amount NUMERIC(14,4) NOT NULL DEFAULT 0.0000,
  total_amount NUMERIC(14,4) NOT NULL DEFAULT 0.0000,
  paid_amount NUMERIC(14,4) NOT NULL DEFAULT 0.0000,
  balance_amount NUMERIC(14,4) NOT NULL DEFAULT 0.0000,
  status VARCHAR(32) NOT NULL DEFAULT 'UNPAID' CHECK (status IN ('DRAFT', 'UNPAID', 'PARTIALLY_PAID', 'PAID', 'CANCELLED', 'REFUNDED')),
  due_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cln_invoices_number UNIQUE (tenant_id, invoice_number)
);

-- 24. Invoice Line Items
CREATE TABLE IF NOT EXISTS cln_invoice_items (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  invoice_id VARCHAR(64) NOT NULL REFERENCES cln_invoices(id) ON DELETE CASCADE,
  item_type VARCHAR(32) NOT NULL DEFAULT 'SERVICE',
  item_code VARCHAR(64) NOT NULL,
  description VARCHAR(255) NOT NULL,
  quantity NUMERIC(10,2) NOT NULL DEFAULT 1.00,
  unit_price NUMERIC(14,4) NOT NULL DEFAULT 0.0000,
  amount NUMERIC(14,4) NOT NULL DEFAULT 0.0000,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 25. Invoice Payments & Receipts
CREATE TABLE IF NOT EXISTS cln_invoice_payments (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  invoice_id VARCHAR(64) NOT NULL REFERENCES cln_invoices(id) ON DELETE CASCADE,
  payment_number VARCHAR(64) NOT NULL,
  payment_method VARCHAR(32) NOT NULL DEFAULT 'CASH' CHECK (payment_method IN ('CASH', 'CREDIT_CARD', 'DEBIT_CARD', 'MOBILE_MONEY', 'INSURANCE', 'UPI', 'OTHER')),
  amount NUMERIC(14,4) NOT NULL CHECK (amount > 0),
  payment_date TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  transaction_reference VARCHAR(128),
  receipt_number VARCHAR(64),
  is_refund BOOLEAN NOT NULL DEFAULT false,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cln_payments_number UNIQUE (tenant_id, payment_number)
);

-- 26. Teleconsultations
CREATE TABLE IF NOT EXISTS cln_teleconsultations (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  appointment_id VARCHAR(64) NOT NULL REFERENCES cln_appointments(id) ON DELETE CASCADE,
  patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE RESTRICT,
  practitioner_id VARCHAR(64) NOT NULL REFERENCES cln_practitioners(id) ON DELETE RESTRICT,
  meeting_room_id VARCHAR(128) NOT NULL,
  join_url TEXT NOT NULL,
  session_status VARCHAR(32) NOT NULL DEFAULT 'SCHEDULED' CHECK (session_status IN ('SCHEDULED', 'WAITING', 'CONNECTED', 'COMPLETED', 'DISCONNECTED')),
  started_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  recording_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 27. Clinical Documents & Attachments
CREATE TABLE IF NOT EXISTS cln_documents (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE CASCADE,
  encounter_id VARCHAR(64) REFERENCES cln_encounters(id) ON DELETE SET NULL,
  document_name VARCHAR(255) NOT NULL,
  document_category VARCHAR(64) NOT NULL DEFAULT 'CLINICAL_NOTE' CHECK (document_category IN ('CLINICAL_NOTE', 'LAB_SCAN', 'EXTERNAL_REFERRAL', 'ID_PROOF', 'CONSENT_FORM', 'PRESCRIPTION_SCAN', 'OTHER')),
  file_path TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL,
  mime_type VARCHAR(128) NOT NULL,
  uploaded_by VARCHAR(64) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 28. Clinical Form Definitions (JSON Schema Templates)
CREATE TABLE IF NOT EXISTS cln_form_definitions (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  form_code VARCHAR(64) NOT NULL,
  form_name VARCHAR(255) NOT NULL,
  specialty VARCHAR(128) NOT NULL DEFAULT 'GENERAL',
  version INT NOT NULL DEFAULT 1,
  schema_json JSONB NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cln_form_definitions UNIQUE (tenant_id, form_code, version)
);

-- 29. Clinical Form Submissions
CREATE TABLE IF NOT EXISTS cln_form_submissions (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  form_definition_id VARCHAR(64) NOT NULL REFERENCES cln_form_definitions(id) ON DELETE RESTRICT,
  encounter_id VARCHAR(64) NOT NULL REFERENCES cln_encounters(id) ON DELETE CASCADE,
  patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE CASCADE,
  version_snapshot INT NOT NULL,
  answers_json JSONB NOT NULL,
  submitted_by VARCHAR(64) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 30. Follow-Up Management (Recalls & Action Items)
CREATE TABLE IF NOT EXISTS cln_followups (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE CASCADE,
  encounter_id VARCHAR(64) REFERENCES cln_encounters(id) ON DELETE SET NULL,
  practitioner_id VARCHAR(64) NOT NULL REFERENCES cln_practitioners(id) ON DELETE RESTRICT,
  target_date DATE NOT NULL,
  reason TEXT NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'SCHEDULED', 'COMPLETED', 'CANCELLED')),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 31. Communications & Notifications Log
CREATE TABLE IF NOT EXISTS cln_notifications (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  recipient_phone VARCHAR(64),
  recipient_email VARCHAR(128),
  notification_type VARCHAR(64) NOT NULL DEFAULT 'APPOINTMENT_REMINDER',
  channel VARCHAR(16) NOT NULL DEFAULT 'SMS' CHECK (channel IN ('SMS', 'WHATSAPP', 'EMAIL')),
  message_body TEXT NOT NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'SENT' CHECK (status IN ('PENDING', 'SENT', 'FAILED')),
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 32. Universal Clinical Terminology Concepts (ICD-10, LOINC)
CREATE TABLE IF NOT EXISTS cln_terminology_concepts (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  concept_code VARCHAR(64) NOT NULL,
  code_system VARCHAR(64) NOT NULL DEFAULT 'ICD-10',
  display_name VARCHAR(255) NOT NULL,
  concept_class VARCHAR(64) NOT NULL DEFAULT 'DIAGNOSIS',
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cln_concepts UNIQUE (tenant_id, concept_code, code_system)
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) ACTIVATION ON ALL CLINICAL TABLES
-- ============================================================================

DO $$
DECLARE
  tbl RECORD;
BEGIN
  FOR tbl IN
    SELECT tablename FROM pg_tables
    WHERE schemaname = 'public' AND tablename LIKE 'cln_%'
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl.tablename);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY;', tbl.tablename);

    EXECUTE format('DROP POLICY IF EXISTS %I ON %I;', tbl.tablename || '_tenant_isolation', tbl.tablename);
    EXECUTE format(
      'CREATE POLICY %I ON %I USING (tenant_id = current_setting(''app.current_tenant_id'', true));',
      tbl.tablename || '_tenant_isolation',
      tbl.tablename
    );
  END LOOP;
END $$;

-- ============================================================================
-- PERFORMANCE & FILTERING INDEXES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_cln_patients_lookup ON cln_patients (tenant_id, first_name, last_name, phone);
CREATE INDEX IF NOT EXISTS idx_cln_appointments_schedule ON cln_appointments (tenant_id, practitioner_id, start_time, status);
CREATE INDEX IF NOT EXISTS idx_cln_queue_status ON cln_queue_entries (tenant_id, practitioner_id, status, priority, check_in_time);
CREATE INDEX IF NOT EXISTS idx_cln_encounters_patient ON cln_encounters (tenant_id, patient_id, start_time);
CREATE INDEX IF NOT EXISTS idx_cln_observations_encounter ON cln_observations (tenant_id, encounter_id, recorded_at);
CREATE INDEX IF NOT EXISTS idx_cln_diagnoses_encounter ON cln_diagnoses (tenant_id, encounter_id);
CREATE INDEX IF NOT EXISTS idx_cln_prescriptions_encounter ON cln_prescriptions (tenant_id, encounter_id, status);
CREATE INDEX IF NOT EXISTS idx_cln_pharmacy_movements_item ON cln_pharmacy_movements (tenant_id, pharmacy_item_id, created_at);
CREATE INDEX IF NOT EXISTS idx_cln_lab_orders_patient ON cln_lab_orders (tenant_id, patient_id, status);
CREATE INDEX IF NOT EXISTS idx_cln_invoices_patient ON cln_invoices (tenant_id, patient_id, status);
CREATE INDEX IF NOT EXISTS idx_cln_documents_patient ON cln_documents (tenant_id, patient_id, document_category);
CREATE INDEX IF NOT EXISTS idx_cln_followups_date ON cln_followups (tenant_id, target_date, status);
