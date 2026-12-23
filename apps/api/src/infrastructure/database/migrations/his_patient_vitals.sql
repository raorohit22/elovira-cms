-- ============================================================================
-- Migration 029: Enterprise Hospital Information System (HIS) Patient Vitals
-- ============================================================================
-- Relational Schema for Module 05: Patient Vital Tracking & Early Warning System
-- Supporting Multi-parameter Vitals, MAP, BMI, BSA, NEWS2, and Panic Alerts
--
-- Guaranteed Security: 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY
-- ============================================================================

CREATE TABLE IF NOT EXISTS his_patient_vitals (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL REFERENCES his_branches(id) ON DELETE RESTRICT,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_mrn VARCHAR(64) NOT NULL,
  encounter_id VARCHAR(64),
  recorded_by_id VARCHAR(64) NOT NULL,
  recorded_by_name VARCHAR(255) NOT NULL,
  recorded_by_role VARCHAR(64) NOT NULL DEFAULT 'NURSE',
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

  -- Primary Physiological Parameters
  systolic_bp NUMERIC(5, 1) NOT NULL,
  diastolic_bp NUMERIC(5, 1) NOT NULL,
  map_pressure NUMERIC(5, 1) NOT NULL,
  heart_rate NUMERIC(5, 1) NOT NULL,
  respiratory_rate NUMERIC(5, 1) NOT NULL,
  temperature_celsius NUMERIC(4, 2) NOT NULL,
  spo2_percentage NUMERIC(5, 1) NOT NULL,
  on_supplemental_oxygen BOOLEAN NOT NULL DEFAULT false,
  supplemental_oxygen_flow_lpm NUMERIC(4, 1),

  -- Secondary & Anthropometric Parameters
  pain_score INTEGER,
  blood_glucose_mgdl NUMERIC(6, 1),
  glucose_context VARCHAR(32),
  height_cm NUMERIC(5, 1),
  weight_kg NUMERIC(5, 2),
  bmi NUMERIC(5, 2),
  bsa NUMERIC(5, 2),

  -- Neurological & Early Warning System
  consciousness_avpu VARCHAR(32) NOT NULL DEFAULT 'ALERT',
  news2_score INTEGER NOT NULL DEFAULT 0,
  news2_risk_level VARCHAR(32) NOT NULL DEFAULT 'LOW',
  is_panic_value BOOLEAN NOT NULL DEFAULT false,
  panic_reason TEXT,

  clinical_notes TEXT,
  metadata_json JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_patient_vitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_patient_vitals FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_patient_vitals
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_vitals_tenant ON his_patient_vitals(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_vitals_patient ON his_patient_vitals(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_his_vitals_encounter ON his_patient_vitals(tenant_id, encounter_id);
CREATE INDEX IF NOT EXISTS idx_his_vitals_time ON his_patient_vitals(tenant_id, recorded_at);
CREATE INDEX IF NOT EXISTS idx_his_vitals_news2 ON his_patient_vitals(tenant_id, news2_risk_level);
CREATE INDEX IF NOT EXISTS idx_his_vitals_panic ON his_patient_vitals(tenant_id, is_panic_value);
