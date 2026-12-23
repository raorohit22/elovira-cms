-- ============================================================================
-- Migration 037: Enterprise Hospital Information System (HIS) Blood Bank
-- ============================================================================
-- Relational Schema for Module 13: Blood Bank & Transfusion Safety
-- Supporting Donor Screening, Unit Quarantine, Viral Serology, Cross-Match, and Issue
-- Guaranteed Security: 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY
-- ============================================================================

-- 1. Blood Donors
CREATE TABLE IF NOT EXISTS his_blood_donors (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL,
  donor_number VARCHAR(64) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  gender VARCHAR(32) NOT NULL,
  date_of_birth DATE NOT NULL,
  blood_group VARCHAR(32) NOT NULL,
  donor_type VARCHAR(64) NOT NULL,
  contact_phone VARCHAR(64) NOT NULL,
  hemoglobin_g_per_dl NUMERIC(5,2) NOT NULL,
  body_weight_kg NUMERIC(6,2) NOT NULL,
  systolic_bp INTEGER NOT NULL,
  diastolic_bp INTEGER NOT NULL,
  eligibility_status VARCHAR(32) NOT NULL DEFAULT 'ELIGIBLE',
  deferral_reason TEXT,
  last_donation_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_blood_donors ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_blood_donors FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_blood_donors
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_donors_tenant ON his_blood_donors(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_donors_group ON his_blood_donors(tenant_id, blood_group);
CREATE INDEX IF NOT EXISTS idx_his_donors_status ON his_blood_donors(tenant_id, eligibility_status);

-- 2. Blood Units
CREATE TABLE IF NOT EXISTS his_blood_units (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL,
  unit_number VARCHAR(64) NOT NULL,
  donor_id VARCHAR(64) NOT NULL,
  donor_number VARCHAR(64) NOT NULL,
  blood_group VARCHAR(32) NOT NULL,
  component_type VARCHAR(64) NOT NULL,
  volume_ml INTEGER NOT NULL,
  collection_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  storage_location VARCHAR(64) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'QUARANTINED',
  serology_json JSONB,
  reserved_for_patient_id VARCHAR(64),
  reserved_for_patient_name VARCHAR(255),
  issued_to_location VARCHAR(64),
  issued_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_blood_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_blood_units FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_blood_units
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_units_tenant ON his_blood_units(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_units_group ON his_blood_units(tenant_id, blood_group);
CREATE INDEX IF NOT EXISTS idx_his_units_comp ON his_blood_units(tenant_id, component_type);
CREATE INDEX IF NOT EXISTS idx_his_units_status ON his_blood_units(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_his_units_expiry ON his_blood_units(tenant_id, expiry_date);

-- 3. Cross-Match Records
CREATE TABLE IF NOT EXISTS his_cross_matches (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  request_number VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_mrn VARCHAR(64) NOT NULL,
  recipient_blood_group VARCHAR(32) NOT NULL,
  blood_unit_id VARCHAR(64) NOT NULL,
  blood_unit_number VARCHAR(64) NOT NULL,
  unit_blood_group VARCHAR(32) NOT NULL,
  crossmatch_method VARCHAR(64) NOT NULL,
  compatibility_result VARCHAR(32) NOT NULL,
  tested_by_id VARCHAR(64) NOT NULL,
  tested_by_name VARCHAR(255) NOT NULL,
  tested_at TIMESTAMPTZ NOT NULL,
  reserved_until TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_cross_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_cross_matches FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_cross_matches
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_xm_tenant ON his_cross_matches(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_xm_patient ON his_cross_matches(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_his_xm_unit ON his_cross_matches(tenant_id, blood_unit_id);
