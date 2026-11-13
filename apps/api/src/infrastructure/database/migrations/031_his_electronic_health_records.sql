-- ============================================================================
-- Migration 031: Enterprise Hospital Information System (HIS) Electronic Health Records
-- ============================================================================
-- Relational Schema for Module 07: Electronic Health Records (EHR) & Problem List
-- Supporting FHIR IPS Profiles, Problem Lists, Allergy Registries, and Event Streams
--
-- Guaranteed Security: 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY
-- ============================================================================

-- 1. Patient Problem List & Chronic Diagnoses
CREATE TABLE IF NOT EXISTS his_patient_problems (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  code VARCHAR(64) NOT NULL,
  name VARCHAR(255) NOT NULL,
  clinical_status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
  verification_status VARCHAR(32) NOT NULL DEFAULT 'CONFIRMED',
  onset_date DATE,
  resolution_date DATE,
  severity VARCHAR(32),
  clinical_notes TEXT,
  recorded_by_id VARCHAR(64) NOT NULL,
  recorded_by_name VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_patient_problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_patient_problems FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_patient_problems
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_problems_tenant ON his_patient_problems(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_problems_patient ON his_patient_problems(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_his_problems_code ON his_patient_problems(tenant_id, code);
CREATE INDEX IF NOT EXISTS idx_his_problems_status ON his_patient_problems(tenant_id, clinical_status);

-- 2. Patient Allergy & Adverse Reaction Registry
CREATE TABLE IF NOT EXISTS his_patient_allergies (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  allergen VARCHAR(255) NOT NULL,
  category VARCHAR(64) NOT NULL DEFAULT 'MEDICATION',
  criticality VARCHAR(32) NOT NULL DEFAULT 'HIGH',
  clinical_status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
  reactions_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  recorded_by_id VARCHAR(64) NOT NULL,
  recorded_by_name VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_patient_allergies ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_patient_allergies FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_patient_allergies
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_allergies_tenant ON his_patient_allergies(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_allergies_patient ON his_patient_allergies(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_his_allergies_status ON his_patient_allergies(tenant_id, clinical_status);
