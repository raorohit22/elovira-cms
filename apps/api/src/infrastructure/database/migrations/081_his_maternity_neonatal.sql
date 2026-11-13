-- Migration: 081_his_maternity_neonatal.sql
-- Module: Maternity, Antenatal Care (ANC) & Neonatal Suite
-- Enterprise-grade maternal and child health tracking

-- =============================================================================
-- 1. Antenatal Care (ANC) Pregnancy Episodes
-- =============================================================================
CREATE TABLE IF NOT EXISTS his_anc_pregnancy_episodes (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  mother_patient_id VARCHAR(64) NOT NULL,
  gravida INT NOT NULL DEFAULT 1,
  para INT NOT NULL DEFAULT 0,
  abortus INT NOT NULL DEFAULT 0,
  living_children INT NOT NULL DEFAULT 0,
  last_menstrual_period DATE NOT NULL,
  estimated_delivery_date DATE NOT NULL,
  blood_group VARCHAR(16) NOT NULL,
  is_high_risk BOOLEAN NOT NULL DEFAULT FALSE,
  risk_factors JSONB NOT NULL DEFAULT '[]'::jsonb,
  status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'DELIVERED', 'COMPLETED', 'TERMINATED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_mother_active_pregnancy UNIQUE (tenant_id, mother_patient_id, status)
);
CREATE INDEX IF NOT EXISTS idx_anc_episodes_mother ON his_anc_pregnancy_episodes(tenant_id, mother_patient_id);
CREATE INDEX IF NOT EXISTS idx_anc_episodes_edd ON his_anc_pregnancy_episodes(tenant_id, estimated_delivery_date);

-- =============================================================================
-- 2. Antenatal Care (ANC) Routine & Trimester Clinical Visits
-- =============================================================================
CREATE TABLE IF NOT EXISTS his_anc_visit_records (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  episode_id VARCHAR(64) NOT NULL REFERENCES his_anc_pregnancy_episodes(id) ON DELETE CASCADE,
  mother_patient_id VARCHAR(64) NOT NULL,
  visit_number INT NOT NULL,
  visit_date DATE NOT NULL,
  gestational_age_weeks NUMERIC(4, 1) NOT NULL,
  fundal_height_cm NUMERIC(4, 1),
  fetal_heart_rate_bpm INT,
  fetal_presentation VARCHAR(32) DEFAULT 'CEPHALIC',
  maternal_weight_kg NUMERIC(5, 2),
  systolic_bp INT,
  diastolic_bp INT,
  urine_protein VARCHAR(16) DEFAULT 'NIL',
  urine_glucose VARCHAR(16) DEFAULT 'NIL',
  clinical_notes TEXT,
  next_visit_date DATE,
  attending_clinician_id VARCHAR(64) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_anc_visits_episode ON his_anc_visit_records(tenant_id, episode_id);

-- =============================================================================
-- 3. Labor Room & Delivery Suite Event Logs
-- =============================================================================
CREATE TABLE IF NOT EXISTS his_delivery_logs (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  episode_id VARCHAR(64) NOT NULL REFERENCES his_anc_pregnancy_episodes(id),
  mother_patient_id VARCHAR(64) NOT NULL,
  admission_datetime TIMESTAMPTZ NOT NULL,
  delivery_datetime TIMESTAMPTZ NOT NULL,
  delivery_mode VARCHAR(32) NOT NULL CHECK (delivery_mode IN ('SPONTANEOUS_VAGINAL', 'ASSISTED_VAGINAL', 'ELECTIVE_CESAREAN', 'EMERGENCY_CESAREAN')),
  delivery_outcome VARCHAR(32) NOT NULL CHECK (delivery_outcome IN ('LIVE_BIRTH', 'STILLBIRTH', 'MACERATED_STILLBIRTH')),
  gestational_weeks_at_delivery NUMERIC(4, 1) NOT NULL,
  estimated_blood_loss_ml INT NOT NULL DEFAULT 200,
  perineal_tear_grade VARCHAR(16) DEFAULT 'NONE',
  episiotomy_performed BOOLEAN NOT NULL DEFAULT FALSE,
  placenta_delivered_at TIMESTAMPTZ,
  placenta_complete BOOLEAN NOT NULL DEFAULT TRUE,
  maternal_complications JSONB NOT NULL DEFAULT '[]'::jsonb,
  attending_obstetrician_id VARCHAR(64) NOT NULL,
  attending_pediatrician_id VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_delivery_mother ON his_delivery_logs(tenant_id, mother_patient_id);

-- =============================================================================
-- 4. Neonatal Birth & APGAR Assessment Records
-- =============================================================================
CREATE TABLE IF NOT EXISTS his_neonatal_birth_records (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  delivery_log_id VARCHAR(64) NOT NULL REFERENCES his_delivery_logs(id) ON DELETE CASCADE,
  mother_patient_id VARCHAR(64) NOT NULL,
  baby_patient_id VARCHAR(64),
  birth_order VARCHAR(16) NOT NULL DEFAULT 'SINGLE' CHECK (birth_order IN ('SINGLE', 'TWIN_A', 'TWIN_B', 'TRIPLET_A', 'TRIPLET_B', 'TRIPLET_C')),
  gender VARCHAR(16) NOT NULL CHECK (gender IN ('M', 'F', 'O')),
  birth_datetime TIMESTAMPTZ NOT NULL,
  birth_weight_grams INT NOT NULL,
  length_cm NUMERIC(4, 1) NOT NULL,
  head_circumference_cm NUMERIC(4, 1) NOT NULL,
  apgar_1_min INT NOT NULL CHECK (apgar_1_min BETWEEN 0 AND 10),
  apgar_5_min INT NOT NULL CHECK (apgar_5_min BETWEEN 0 AND 10),
  apgar_10_min INT CHECK (apgar_10_min BETWEEN 0 AND 10),
  vitamin_k_administered BOOLEAN NOT NULL DEFAULT FALSE,
  eye_prophylaxis_given BOOLEAN NOT NULL DEFAULT FALSE,
  resuscitation_required BOOLEAN NOT NULL DEFAULT FALSE,
  nic_admission_required BOOLEAN NOT NULL DEFAULT FALSE,
  status VARCHAR(32) NOT NULL DEFAULT 'HEALTHY',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_neonatal_delivery ON his_neonatal_birth_records(tenant_id, delivery_log_id);
CREATE INDEX IF NOT EXISTS idx_neonatal_baby ON his_neonatal_birth_records(tenant_id, baby_patient_id);

-- =============================================================================
-- 5. Postnatal Care (PNC) Checkup Visits
-- =============================================================================
CREATE TABLE IF NOT EXISTS his_pnc_checkup_records (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  delivery_log_id VARCHAR(64) NOT NULL REFERENCES his_delivery_logs(id),
  mother_patient_id VARCHAR(64) NOT NULL,
  postnatal_day INT NOT NULL,
  checkup_date DATE NOT NULL,
  maternal_bp_systolic INT,
  maternal_bp_diastolic INT,
  maternal_temperature_celsius NUMERIC(4, 2),
  uterine_involution VARCHAR(32) NOT NULL DEFAULT 'NORMAL',
  lochia_assessment VARCHAR(32) NOT NULL DEFAULT 'NORMAL_RUBRA',
  breastfeeding_status VARCHAR(32) NOT NULL DEFAULT 'EXCLUSIVE',
  neonatal_jaundice_screened BOOLEAN NOT NULL DEFAULT TRUE,
  neonatal_jaundice_present BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT,
  examiner_id VARCHAR(64) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_pnc_mother ON his_pnc_checkup_records(tenant_id, mother_patient_id);

-- =============================================================================
-- Multi-Tenant PostgreSQL Row-Level Security (RLS) Policies
-- =============================================================================
ALTER TABLE his_anc_pregnancy_episodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_anc_pregnancy_episodes FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_anc_pregnancy_episodes
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_anc_visit_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_anc_visit_records FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_anc_visit_records
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_delivery_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_delivery_logs FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_delivery_logs
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_neonatal_birth_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_neonatal_birth_records FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_neonatal_birth_records
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_pnc_checkup_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_pnc_checkup_records FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_pnc_checkup_records
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
