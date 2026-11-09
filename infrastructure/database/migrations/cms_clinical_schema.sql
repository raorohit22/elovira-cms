-- =============================================================================
-- Migration 002: Elovira Clinic Management System (CMS) Relational Schema
-- Covers All 28 Outpatient Clinic Modules with PostgreSQL Native RLS
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Clinic Branches & Physical Facilities
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cln_branches (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(20) NOT NULL,
    phone VARCHAR(30),
    email VARCHAR(255),
    address JSONB,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_tenant_branch_code UNIQUE (tenant_id, code)
);

-- -----------------------------------------------------------------------------
-- 2. Master Patient Index (MPI) & Patient Directory
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cln_patients (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    branch_id VARCHAR(64) REFERENCES cln_branches(id) ON DELETE SET NULL,
    mrn VARCHAR(50) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    dob DATE NOT NULL,
    gender VARCHAR(20) NOT NULL,
    blood_group VARCHAR(10),
    phone VARCHAR(30) NOT NULL,
    email VARCHAR(255),
    national_id VARCHAR(100),
    abha_id VARCHAR(50),
    address JSONB,
    emergency_contact JSONB,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_tenant_patient_mrn UNIQUE (tenant_id, mrn)
);

CREATE INDEX IF NOT EXISTS idx_cln_patients_phone ON cln_patients(tenant_id, phone);
CREATE INDEX IF NOT EXISTS idx_cln_patients_name ON cln_patients(tenant_id, last_name, first_name);
CREATE INDEX IF NOT EXISTS idx_cln_patients_abha ON cln_patients(tenant_id, abha_id) WHERE abha_id IS NOT NULL;

-- -----------------------------------------------------------------------------
-- 3. Practitioners & Clinicians Roster
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cln_practitioners (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    branch_id VARCHAR(64) REFERENCES cln_branches(id) ON DELETE SET NULL,
    user_id VARCHAR(64) REFERENCES users(id) ON DELETE SET NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    specialty VARCHAR(100) NOT NULL,
    license_number VARCHAR(100) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    email VARCHAR(255) NOT NULL,
    consultation_fee NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    follow_up_fee NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    is_available_telehealth BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_tenant_practitioner_license UNIQUE (tenant_id, license_number)
);

-- -----------------------------------------------------------------------------
-- 4. Appointment Management & Scheduling
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cln_appointments (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    branch_id VARCHAR(64) REFERENCES cln_branches(id) ON DELETE SET NULL,
    appointment_number VARCHAR(50) NOT NULL,
    patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE CASCADE,
    practitioner_id VARCHAR(64) NOT NULL REFERENCES cln_practitioners(id) ON DELETE RESTRICT,
    slot_start TIMESTAMPTZ NOT NULL,
    slot_end TIMESTAMPTZ NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'SCHEDULED',
    type VARCHAR(30) NOT NULL DEFAULT 'AMBULATORY',
    chief_complaint TEXT,
    cancellation_reason VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_tenant_appointment_number UNIQUE (tenant_id, appointment_number)
);

CREATE INDEX IF NOT EXISTS idx_cln_appointments_schedule ON cln_appointments(tenant_id, practitioner_id, slot_start);
CREATE INDEX IF NOT EXISTS idx_cln_appointments_patient ON cln_appointments(tenant_id, patient_id);

-- -----------------------------------------------------------------------------
-- 5. Live Outpatient (OPD) Queue & Triage Management
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cln_queue_entries (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    branch_id VARCHAR(64) REFERENCES cln_branches(id) ON DELETE SET NULL,
    token_number VARCHAR(30) NOT NULL,
    patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE CASCADE,
    practitioner_id VARCHAR(64) REFERENCES cln_practitioners(id) ON DELETE SET NULL,
    appointment_id VARCHAR(64) REFERENCES cln_appointments(id) ON DELETE SET NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'WAITING',
    priority VARCHAR(20) NOT NULL DEFAULT 'ROUTINE',
    entered_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    called_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_cln_queue_active ON cln_queue_entries(tenant_id, status, entered_at);

-- -----------------------------------------------------------------------------
-- 6. Clinical Encounters & Electronic Health Records (EHR)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cln_encounters (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    branch_id VARCHAR(64) REFERENCES cln_branches(id) ON DELETE SET NULL,
    encounter_number VARCHAR(50) NOT NULL,
    patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE CASCADE,
    practitioner_id VARCHAR(64) NOT NULL REFERENCES cln_practitioners(id) ON DELETE RESTRICT,
    appointment_id VARCHAR(64) REFERENCES cln_appointments(id) ON DELETE SET NULL,
    encounter_type VARCHAR(30) NOT NULL DEFAULT 'AMBULATORY',
    status VARCHAR(30) NOT NULL DEFAULT 'IN_PROGRESS',
    started_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMPTZ,
    soap_subjective TEXT,
    soap_objective TEXT,
    soap_assessment TEXT,
    soap_plan TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_tenant_encounter_number UNIQUE (tenant_id, encounter_number)
);

CREATE INDEX IF NOT EXISTS idx_cln_encounters_patient ON cln_encounters(tenant_id, patient_id);

-- -----------------------------------------------------------------------------
-- 7. Physiological Vitals Tracking
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cln_vitals (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE CASCADE,
    encounter_id VARCHAR(64) REFERENCES cln_encounters(id) ON DELETE SET NULL,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    recorded_by VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    temperature_celsius NUMERIC(4,1),
    systolic_bp INT,
    diastolic_bp INT,
    heart_rate_bpm INT,
    respiratory_rate_bpm INT,
    spo2_percent NUMERIC(4,1),
    height_cm NUMERIC(5,1),
    weight_kg NUMERIC(5,2),
    bmi NUMERIC(4,1)
);

CREATE INDEX IF NOT EXISTS idx_cln_vitals_patient_timeline ON cln_vitals(tenant_id, patient_id, recorded_at DESC);

-- -----------------------------------------------------------------------------
-- 8. Medical History & Allergies
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cln_medical_history (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE CASCADE,
    condition_name VARCHAR(255) NOT NULL,
    diagnosed_year INT,
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cln_allergies (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE CASCADE,
    allergen VARCHAR(255) NOT NULL,
    allergy_type VARCHAR(50) NOT NULL DEFAULT 'DRUG',
    severity VARCHAR(20) NOT NULL DEFAULT 'MODERATE',
    reaction TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------------------------------
-- 9. ICD-10 Diagnoses
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cln_diagnoses (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    encounter_id VARCHAR(64) NOT NULL REFERENCES cln_encounters(id) ON DELETE CASCADE,
    patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE CASCADE,
    icd10_code VARCHAR(20) NOT NULL,
    description VARCHAR(255) NOT NULL,
    diagnosis_type VARCHAR(30) NOT NULL DEFAULT 'PRIMARY',
    is_chronic BOOLEAN NOT NULL DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_cln_diagnoses_patient ON cln_diagnoses(tenant_id, patient_id);

-- -----------------------------------------------------------------------------
-- 10. Electronic Prescriptions & Medication Items
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cln_prescriptions (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    prescription_number VARCHAR(50) NOT NULL,
    encounter_id VARCHAR(64) NOT NULL REFERENCES cln_encounters(id) ON DELETE CASCADE,
    patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE CASCADE,
    practitioner_id VARCHAR(64) NOT NULL REFERENCES cln_practitioners(id) ON DELETE RESTRICT,
    issued_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    valid_until DATE,
    notes TEXT,
    CONSTRAINT uq_tenant_prescription_number UNIQUE (tenant_id, prescription_number)
);

CREATE TABLE IF NOT EXISTS cln_prescription_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    prescription_id VARCHAR(64) NOT NULL REFERENCES cln_prescriptions(id) ON DELETE CASCADE,
    medication_name VARCHAR(255) NOT NULL,
    dosage VARCHAR(50) NOT NULL,
    dosage_form VARCHAR(50) NOT NULL DEFAULT 'TABLET',
    frequency VARCHAR(50) NOT NULL,
    duration_days INT NOT NULL DEFAULT 5,
    total_quantity INT NOT NULL DEFAULT 10,
    instructions TEXT
);

-- -----------------------------------------------------------------------------
-- 11. Outpatient Diagnostic Laboratory Orders & Results
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cln_lab_tests (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    sample_type VARCHAR(100),
    standard_price NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    reference_range TEXT,
    unit VARCHAR(30),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uq_tenant_lab_test_code UNIQUE (tenant_id, code)
);

CREATE TABLE IF NOT EXISTS cln_lab_orders (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    order_number VARCHAR(50) NOT NULL,
    patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE CASCADE,
    encounter_id VARCHAR(64) REFERENCES cln_encounters(id) ON DELETE SET NULL,
    ordered_by VARCHAR(64) NOT NULL REFERENCES cln_practitioners(id) ON DELETE RESTRICT,
    status VARCHAR(30) NOT NULL DEFAULT 'ORDERED',
    ordered_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMPTZ,
    CONSTRAINT uq_tenant_lab_order_number UNIQUE (tenant_id, order_number)
);

CREATE TABLE IF NOT EXISTS cln_lab_order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    order_id VARCHAR(64) NOT NULL REFERENCES cln_lab_orders(id) ON DELETE CASCADE,
    test_id VARCHAR(64) NOT NULL REFERENCES cln_lab_tests(id) ON DELETE RESTRICT,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    result_value TEXT,
    is_abnormal BOOLEAN NOT NULL DEFAULT FALSE,
    result_notes TEXT,
    performed_at TIMESTAMPTZ
);

-- -----------------------------------------------------------------------------
-- 12. Dispensary & Clinic Pharmacy Inventory
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cln_pharmacy_items (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    sku VARCHAR(100) NOT NULL,
    name VARCHAR(255) NOT NULL,
    generic_name VARCHAR(255),
    category VARCHAR(100) NOT NULL,
    dosage_form VARCHAR(50) NOT NULL,
    unit_of_measure VARCHAR(30) NOT NULL DEFAULT 'STRIP',
    unit_price NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    reorder_level INT NOT NULL DEFAULT 10,
    total_stock_quantity INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uq_tenant_pharmacy_sku UNIQUE (tenant_id, sku)
);

CREATE TABLE IF NOT EXISTS cln_pharmacy_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    item_id VARCHAR(64) NOT NULL REFERENCES cln_pharmacy_items(id) ON DELETE CASCADE,
    batch_number VARCHAR(100) NOT NULL,
    expiry_date DATE NOT NULL,
    quantity_in_stock INT NOT NULL DEFAULT 0,
    purchase_cost NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    selling_price NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_cln_pharmacy_fefo ON cln_pharmacy_batches(tenant_id, item_id, expiry_date ASC);

-- -----------------------------------------------------------------------------
-- 13. Minor Outpatient Procedures
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cln_procedures (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    encounter_id VARCHAR(64) NOT NULL REFERENCES cln_encounters(id) ON DELETE CASCADE,
    patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE CASCADE,
    procedure_name VARCHAR(255) NOT NULL,
    performed_by VARCHAR(64) NOT NULL REFERENCES cln_practitioners(id) ON DELETE RESTRICT,
    performed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    notes TEXT
);

-- -----------------------------------------------------------------------------
-- 14. Tariffs & Master Rate Card
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cln_tariffs (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL DEFAULT 'CONSULTATION',
    standard_rate NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    tax_percentage NUMERIC(5,2) NOT NULL DEFAULT 0.00,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uq_tenant_tariff_code UNIQUE (tenant_id, code)
);

-- -----------------------------------------------------------------------------
-- 15. Billing, Invoicing & Financial Settlement
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cln_invoices (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    branch_id VARCHAR(64) REFERENCES cln_branches(id) ON DELETE SET NULL,
    invoice_number VARCHAR(50) NOT NULL,
    patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE RESTRICT,
    encounter_id VARCHAR(64) REFERENCES cln_encounters(id) ON DELETE SET NULL,
    doc_status INT NOT NULL DEFAULT 0, -- 0: Draft, 1: Submitted, 2: Cancelled
    subtotal NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    tax_amount NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    discount_amount NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    grand_total NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    paid_amount NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    balance_amount NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    payment_status VARCHAR(30) NOT NULL DEFAULT 'UNPAID',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_tenant_invoice_number UNIQUE (tenant_id, invoice_number)
);

CREATE INDEX IF NOT EXISTS idx_cln_invoices_patient ON cln_invoices(tenant_id, patient_id);

CREATE TABLE IF NOT EXISTS cln_invoice_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    invoice_id VARCHAR(64) NOT NULL REFERENCES cln_invoices(id) ON DELETE CASCADE,
    item_type VARCHAR(50) NOT NULL,
    item_id VARCHAR(64),
    description VARCHAR(255) NOT NULL,
    quantity NUMERIC(10,2) NOT NULL DEFAULT 1.00,
    unit_price NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    discount_amount NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    tax_amount NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    line_total NUMERIC(12,2) NOT NULL DEFAULT 0.00
);

CREATE TABLE IF NOT EXISTS cln_invoice_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    invoice_id VARCHAR(64) NOT NULL REFERENCES cln_invoices(id) ON DELETE CASCADE,
    amount NUMERIC(12,2) NOT NULL,
    payment_method VARCHAR(50) NOT NULL DEFAULT 'CASH',
    reference_transaction_id VARCHAR(100),
    paid_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    received_by VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE RESTRICT
);

-- -----------------------------------------------------------------------------
-- 16. Patient Consents, Documents & Follow-Ups
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cln_patient_consents (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE CASCADE,
    consent_type VARCHAR(100) NOT NULL,
    is_granted BOOLEAN NOT NULL DEFAULT TRUE,
    digital_signature_hash VARCHAR(64),
    granted_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cln_documents (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE CASCADE,
    encounter_id VARCHAR(64) REFERENCES cln_encounters(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    file_type VARCHAR(50) NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    storage_path TEXT NOT NULL,
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cln_follow_ups (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE CASCADE,
    practitioner_id VARCHAR(64) NOT NULL REFERENCES cln_practitioners(id) ON DELETE RESTRICT,
    due_date DATE NOT NULL,
    reason VARCHAR(255) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------------------------------
-- 17. Enable PostgreSQL Native Row-Level Security (RLS) on All CMS Tables
-- -----------------------------------------------------------------------------
DO $$
DECLARE
    tbl text;
BEGIN
    FOR tbl IN 
        SELECT tablename FROM pg_tables 
        WHERE schemaname = 'public' 
        AND tablename LIKE 'cln_%'
    LOOP
        EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
        EXECUTE format('
            DROP POLICY IF EXISTS tenant_isolation_policy ON %I;
            CREATE POLICY tenant_isolation_policy ON %I
                FOR ALL
                USING (
                    current_setting(''app.bypass_rls'', true) = ''on''
                    OR tenant_id = current_setting(''app.current_tenant_id'', true)
                );
        ', tbl, tbl);
    END LOOP;
END
$$;
