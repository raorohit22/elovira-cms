-- ============================================================================
-- Migration 042: Enterprise Hospital Information System (HIS) Diabetes Care
-- ============================================================================
-- Relational Schema for Module 18: Diabetes Care & Chronic Glycemic Management
-- Supporting Profiles, Individualized Targets, PoC Glycemic Logs, and Preventive Exams
-- Guaranteed Security: 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY
-- ============================================================================

CREATE TABLE IF NOT EXISTS his_diabetes_patient_profiles (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL UNIQUE,
  patient_mrn VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  date_of_birth DATE NOT NULL,
  gender VARCHAR(16) NOT NULL,
  diabetes_type VARCHAR(32) NOT NULL,
  diagnosis_date DATE NOT NULL,
  target_hba1c_percentage NUMERIC(4, 2) NOT NULL DEFAULT 7.00,
  current_regimen VARCHAR(64) NOT NULL,
  comorbidities_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  attending_diabetologist_id VARCHAR(64) NOT NULL,
  attending_diabetologist_name VARCHAR(255) NOT NULL,
  last_foot_exam_date DATE,
  last_retinal_exam_date DATE,
  last_microalbumin_ratio_date DATE,
  status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_diabetes_patient_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_diabetes_patient_profiles FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_diabetes_patient_profiles
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_diab_tenant ON his_diabetes_patient_profiles(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_diab_patient ON his_diabetes_patient_profiles(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_his_diab_type ON his_diabetes_patient_profiles(tenant_id, diabetes_type);

CREATE TABLE IF NOT EXISTS his_diabetes_glycemic_logs (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  profile_id VARCHAR(64) NOT NULL REFERENCES his_diabetes_patient_profiles(id) ON DELETE CASCADE,
  measured_at TIMESTAMPTZ NOT NULL,
  reading_type VARCHAR(32) NOT NULL,
  glucose_value_mg_dl NUMERIC(6, 2) NOT NULL,
  insulin_dose_units NUMERIC(5, 2),
  carbs_grams NUMERIC(5, 2),
  flag VARCHAR(32) NOT NULL,
  clinical_action_recommended TEXT NOT NULL,
  notes TEXT,
  source VARCHAR(32) NOT NULL DEFAULT 'POINT_OF_CARE',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_diabetes_glycemic_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_diabetes_glycemic_logs FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_diabetes_glycemic_logs
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_glyc_tenant ON his_diabetes_glycemic_logs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_glyc_patient ON his_diabetes_glycemic_logs(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_his_glyc_measured ON his_diabetes_glycemic_logs(tenant_id, measured_at);
CREATE INDEX IF NOT EXISTS idx_his_glyc_flag ON his_diabetes_glycemic_logs(tenant_id, flag);
