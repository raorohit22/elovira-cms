-- Migration: 072_his_multitenancy_multilocation.sql
-- Module 48: Healthcare Multi-Location & Branch Management

CREATE TABLE IF NOT EXISTS his_hospital_facilities (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  facility_code VARCHAR(64) NOT NULL,
  facility_name VARCHAR(128) NOT NULL,
  facility_type VARCHAR(64) NOT NULL,
  parent_facility_id VARCHAR(64),
  address TEXT NOT NULL,
  latitude NUMERIC(10, 7) NOT NULL,
  longitude NUMERIC(10, 7) NOT NULL,
  timezone VARCHAR(64) NOT NULL DEFAULT 'UTC',
  is_operating BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_facility_code_tenant UNIQUE (tenant_id, facility_code)
);

CREATE TABLE IF NOT EXISTS his_inter_facility_referrals (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  referral_number VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(128) NOT NULL,
  source_facility_id VARCHAR(64) NOT NULL,
  target_facility_id VARCHAR(64) NOT NULL,
  clinical_reason TEXT NOT NULL,
  urgency VARCHAR(32) NOT NULL DEFAULT 'ROUTINE',
  status VARCHAR(32) NOT NULL DEFAULT 'INITIATED',
  referred_by VARCHAR(64) NOT NULL,
  accepted_by VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_referral_num UNIQUE (tenant_id, referral_number)
);

-- RLS
ALTER TABLE his_hospital_facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_hospital_facilities FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_hospital_facilities
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_inter_facility_referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_inter_facility_referrals FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_inter_facility_referrals
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
