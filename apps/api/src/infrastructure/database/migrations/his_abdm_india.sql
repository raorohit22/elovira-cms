-- Migration: 078_his_abdm_india.sql
-- Module 54: Ayushman Bharat Digital Mission (ABDM India Gateway)

CREATE TABLE IF NOT EXISTS his_abha_profiles (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  abha_number VARCHAR(64) NOT NULL,
  abha_address VARCHAR(128) NOT NULL,
  full_name VARCHAR(128) NOT NULL,
  gender VARCHAR(16) NOT NULL,
  year_of_birth VARCHAR(16) NOT NULL,
  mobile_number VARCHAR(32) NOT NULL,
  kyc_status VARCHAR(32) NOT NULL DEFAULT 'VERIFIED',
  linked_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_abha_patient UNIQUE (tenant_id, patient_id),
  CONSTRAINT uq_abha_address UNIQUE (tenant_id, abha_address)
);

CREATE TABLE IF NOT EXISTS his_abdm_consent_artifacts (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  consent_request_id VARCHAR(64) NOT NULL,
  abha_address VARCHAR(128) NOT NULL,
  hiu_id VARCHAR(64) NOT NULL,
  hip_id VARCHAR(64) NOT NULL,
  health_info_types JSONB NOT NULL DEFAULT '[]'::jsonb,
  purpose_code VARCHAR(32) NOT NULL,
  date_range_from TIMESTAMPTZ NOT NULL,
  date_range_to TIMESTAMPTZ NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'REQUESTED',
  signature_artifact TEXT,
  granted_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS his_hip_record_discoveries (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  transaction_id VARCHAR(64) NOT NULL,
  abha_address VARCHAR(128) NOT NULL,
  matched_patient_id VARCHAR(64) NOT NULL,
  matched_records_count INT NOT NULL DEFAULT 0,
  discovery_status VARCHAR(32) NOT NULL DEFAULT 'DISCOVERED',
  discovered_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RLS
ALTER TABLE his_abha_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_abha_profiles FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_abha_profiles
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_abdm_consent_artifacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_abdm_consent_artifacts FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_abdm_consent_artifacts
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_hip_record_discoveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_hip_record_discoveries FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_hip_record_discoveries
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
