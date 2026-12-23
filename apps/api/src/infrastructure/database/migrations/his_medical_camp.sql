-- ============================================================================
-- Migration 041: Enterprise Hospital Information System (HIS) Medical Camp Management
-- ============================================================================
-- Relational Schema for Module 17: Medical Camp & Community Outreach Management
-- Supporting Camps, Beneficiary Screenings, PoC Vitals, Referrals, and Meds
-- Guaranteed Security: 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY
-- ============================================================================

CREATE TABLE IF NOT EXISTS his_medical_camps (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL,
  camp_code VARCHAR(64) NOT NULL,
  name VARCHAR(255) NOT NULL,
  camp_type VARCHAR(64) NOT NULL,
  venue_address TEXT NOT NULL,
  target_village_or_ward VARCHAR(255) NOT NULL,
  latitude NUMERIC(10, 6),
  longitude NUMERIC(10, 6),
  geofence_radius_meters INT DEFAULT 500,
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ NOT NULL,
  lead_physician_id VARCHAR(64) NOT NULL,
  lead_physician_name VARCHAR(255) NOT NULL,
  target_beneficiaries INT NOT NULL DEFAULT 100,
  actual_beneficiaries_screened INT NOT NULL DEFAULT 0,
  budget_allocated NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  budget_spent NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  sponsoring_ngo_or_partner VARCHAR(255),
  status VARCHAR(32) NOT NULL DEFAULT 'PLANNED',
  concluded_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_medical_camps ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_medical_camps FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_medical_camps
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_camp_tenant ON his_medical_camps(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_camp_code ON his_medical_camps(tenant_id, camp_code);
CREATE INDEX IF NOT EXISTS idx_his_camp_status ON his_medical_camps(tenant_id, status);

CREATE TABLE IF NOT EXISTS his_camp_beneficiary_screenings (
  id VARCHAR(64) PRIMARY KEY,
  camp_id VARCHAR(64) NOT NULL REFERENCES his_medical_camps(id) ON DELETE CASCADE,
  tenant_id VARCHAR(64) NOT NULL,
  token_number VARCHAR(32) NOT NULL,
  beneficiary_name VARCHAR(255) NOT NULL,
  masked_national_id VARCHAR(64),
  age_years INT NOT NULL,
  gender VARCHAR(16) NOT NULL,
  phone_contact VARCHAR(64) NOT NULL,
  village_or_district VARCHAR(255) NOT NULL,
  chief_complaints TEXT NOT NULL,
  vitals_json JSONB NOT NULL,
  screening_outcome VARCHAR(64) NOT NULL,
  referral_urgency VARCHAR(64) NOT NULL DEFAULT 'NONE',
  referral_hospital_branch_id VARCHAR(64),
  referral_department VARCHAR(64),
  referral_notes TEXT,
  dispensed_medications_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  screened_by_physician_id VARCHAR(64) NOT NULL,
  screened_by_physician_name VARCHAR(255) NOT NULL,
  screened_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_camp_beneficiary_screenings ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_camp_beneficiary_screenings FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_camp_beneficiary_screenings
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_scr_tenant ON his_camp_beneficiary_screenings(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_scr_camp ON his_camp_beneficiary_screenings(tenant_id, camp_id);
CREATE INDEX IF NOT EXISTS idx_his_scr_outcome ON his_camp_beneficiary_screenings(tenant_id, screening_outcome);
CREATE INDEX IF NOT EXISTS idx_his_scr_referral ON his_camp_beneficiary_screenings(tenant_id, referral_urgency);
