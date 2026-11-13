-- ============================================================================
-- Migration 086: Schema-Driven Custom Clinical Forms Builder & Dynamic Encounters
-- Aligned with OpenMRS Form Builder, Bahmni Clinical Forms, and FHIR Questionnaire
-- ============================================================================

-- 1. Table: Dynamic Clinical Form Definitions & Schemas
CREATE TABLE IF NOT EXISTS his_clinical_forms (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    code VARCHAR(64) NOT NULL,
    name VARCHAR(255) NOT NULL,
    version VARCHAR(32) NOT NULL,
    encounter_type VARCHAR(64) NOT NULL,
    department_id VARCHAR(64),
    description TEXT NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'DRAFT', -- 'DRAFT', 'PUBLISHED', 'RETIRED'
    schema_json JSONB NOT NULL,                 -- Sections, questions, validation rules, skip logic
    published_at TIMESTAMPTZ,
    published_by_staff_id VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_his_form_code_version UNIQUE (tenant_id, code, version),
    CONSTRAINT fk_his_form_tenant FOREIGN KEY (tenant_id) REFERENCES app_tenants(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_his_form_tenant_status ON his_clinical_forms (tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_his_form_tenant_code ON his_clinical_forms (tenant_id, code);

-- 2. Table: Form Submissions & Dynamic Encounter Observations
CREATE TABLE IF NOT EXISTS his_clinical_form_submissions (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    form_id VARCHAR(64) NOT NULL,
    form_code VARCHAR(64) NOT NULL,
    form_version VARCHAR(32) NOT NULL,
    patient_id VARCHAR(64) NOT NULL,
    patient_name VARCHAR(255) NOT NULL,
    patient_mrn VARCHAR(64) NOT NULL,
    encounter_id VARCHAR(64),
    clinician_id VARCHAR(64) NOT NULL,
    clinician_name VARCHAR(255) NOT NULL,
    responses_json JSONB NOT NULL,               -- Key-value response payload
    extracted_observations_json JSONB NOT NULL,  -- Flattened structured clinical observations for EHR
    status VARCHAR(32) NOT NULL DEFAULT 'SUBMITTED', -- 'SUBMITTED', 'AMENDED', 'VOIDED'
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_his_form_sub_tenant FOREIGN KEY (tenant_id) REFERENCES app_tenants(id) ON DELETE CASCADE,
    CONSTRAINT fk_his_form_sub_form FOREIGN KEY (form_id) REFERENCES his_clinical_forms(id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_his_form_sub_patient ON his_clinical_form_submissions (tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_his_form_sub_form ON his_clinical_form_submissions (tenant_id, form_id);

-- 3. Row-Level Security (RLS)
ALTER TABLE his_clinical_forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_clinical_form_submissions ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'his_forms_tenant_isolation') THEN
        CREATE POLICY his_forms_tenant_isolation ON his_clinical_forms
            FOR ALL USING (tenant_id = CURRENT_SETTING('app.current_tenant_id', true));
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'his_form_submissions_tenant_isolation') THEN
        CREATE POLICY his_form_submissions_tenant_isolation ON his_clinical_form_submissions
            FOR ALL USING (tenant_id = CURRENT_SETTING('app.current_tenant_id', true));
    END IF;
END $$;
