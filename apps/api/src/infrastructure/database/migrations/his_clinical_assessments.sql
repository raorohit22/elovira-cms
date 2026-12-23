-- ============================================================================
-- Migration 028: Enterprise Hospital Information System (HIS) Clinical Assessment
-- ============================================================================
-- Relational Schema for Module 04: Clinical Assessment & Triage
-- Supporting Consultation Reviews, Physical Exams, ICD-10 Diagnoses, MEWS, and Addenda
--
-- Guaranteed Security: 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY
-- ============================================================================

-- 1. Clinical Assessments Master Table
CREATE TABLE IF NOT EXISTS his_clinical_assessments (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL REFERENCES his_branches(id) ON DELETE RESTRICT,
  assessment_code VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_mrn VARCHAR(64) NOT NULL,
  practitioner_id VARCHAR(64) NOT NULL,
  practitioner_name VARCHAR(255) NOT NULL,
  specialty VARCHAR(128) NOT NULL,
  encounter_id VARCHAR(64),
  appointment_id VARCHAR(64),
  assessment_type VARCHAR(64) NOT NULL,
  acuity_level VARCHAR(32) NOT NULL DEFAULT 'URGENT_3',
  mews_score INTEGER NOT NULL DEFAULT 0,
  chief_complaint TEXT NOT NULL,
  hpi TEXT,
  past_medical_history TEXT,
  allergies TEXT,
  vitals_json JSONB DEFAULT '{}'::jsonb,
  review_of_systems_json JSONB DEFAULT '{}'::jsonb,
  physical_examination_json JSONB DEFAULT '{}'::jsonb,
  provisional_diagnoses_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  treatment_plan TEXT NOT NULL,
  orders_requested_json JSONB DEFAULT '[]'::jsonb,
  disposition VARCHAR(64) NOT NULL DEFAULT 'FOLLOW_UP',
  follow_up_date DATE,
  status VARCHAR(32) NOT NULL DEFAULT 'COMPLETED',
  is_locked BOOLEAN NOT NULL DEFAULT true,
  signed_at TIMESTAMPTZ,
  signed_by VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_his_assessment_code UNIQUE (tenant_id, assessment_code)
);

ALTER TABLE his_clinical_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_clinical_assessments FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_clinical_assessments
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_assessments_tenant ON his_clinical_assessments(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_assessments_branch ON his_clinical_assessments(tenant_id, branch_id);
CREATE INDEX IF NOT EXISTS idx_his_assessments_patient ON his_clinical_assessments(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_his_assessments_practitioner ON his_clinical_assessments(tenant_id, practitioner_id);
CREATE INDEX IF NOT EXISTS idx_his_assessments_type ON his_clinical_assessments(tenant_id, assessment_type);
CREATE INDEX IF NOT EXISTS idx_his_assessments_acuity ON his_clinical_assessments(tenant_id, acuity_level);
CREATE INDEX IF NOT EXISTS idx_his_assessments_status ON his_clinical_assessments(tenant_id, status);

-- 2. Audited Legal Clinical Amendments / Addenda
CREATE TABLE IF NOT EXISTS his_assessment_amendments (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  assessment_id VARCHAR(64) NOT NULL REFERENCES his_clinical_assessments(id) ON DELETE CASCADE,
  practitioner_id VARCHAR(64) NOT NULL,
  practitioner_name VARCHAR(255) NOT NULL,
  amendment_reason TEXT NOT NULL,
  addendum_text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_assessment_amendments ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_assessment_amendments FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_assessment_amendments
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_amendments_tenant ON his_assessment_amendments(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_amendments_assessment ON his_assessment_amendments(tenant_id, assessment_id);
