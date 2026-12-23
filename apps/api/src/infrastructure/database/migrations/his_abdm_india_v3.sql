-- Migration: 080_his_abdm_india_v3.sql
-- Completes PostgreSQL schema for ABDM Gateway Transactions, Care Contexts, Linking, and Data Flow
-- Prerequisite: 078_his_abdm_india.sql (creates his_abha_profiles, his_abdm_consent_artifacts, his_hip_record_discoveries)

-- =============================================================================
-- 1. Gateway Inbound/Outbound Transaction Audit Trail
-- =============================================================================
CREATE TABLE IF NOT EXISTS his_abdm_gateway_transactions (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  request_id VARCHAR(64) NOT NULL,
  correlation_id VARCHAR(64),
  workflow_type VARCHAR(64) NOT NULL,
  direction VARCHAR(16) NOT NULL CHECK (direction IN ('INBOUND', 'OUTBOUND')),
  status VARCHAR(32) NOT NULL,
  request_payload JSONB,
  response_payload JSONB,
  error_code VARCHAR(32),
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_abdm_gtw_tenant_request UNIQUE (tenant_id, request_id)
);
CREATE INDEX IF NOT EXISTS idx_abdm_gtw_created ON his_abdm_gateway_transactions(tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_abdm_gtw_workflow ON his_abdm_gateway_transactions(tenant_id, workflow_type);

-- 2. Patient Care Contexts Linked under ABDM
-- =============================================================================
CREATE TABLE IF NOT EXISTS his_abdm_care_contexts (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  care_context_reference VARCHAR(128) NOT NULL,
  care_context_type VARCHAR(64) NOT NULL,
  display_name VARCHAR(255) NOT NULL,
  is_linked BOOLEAN NOT NULL DEFAULT FALSE,
  linked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_abdm_care_context UNIQUE (tenant_id, patient_id, care_context_reference)
);
CREATE INDEX IF NOT EXISTS idx_abdm_cc_patient ON his_abdm_care_contexts(tenant_id, patient_id);

-- 3. Care Context Link Requests (OTP Lifecycle)
-- =============================================================================
CREATE TABLE IF NOT EXISTS his_abdm_link_requests (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  transaction_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  abha_address VARCHAR(128) NOT NULL,
  auth_mode VARCHAR(32) NOT NULL,
  link_reference_number VARCHAR(128) NOT NULL,
  otp_hash VARCHAR(128),
  status VARCHAR(32) NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_abdm_link_ref UNIQUE (tenant_id, link_reference_number)
);
CREATE INDEX IF NOT EXISTS idx_abdm_link_patient ON his_abdm_link_requests(tenant_id, patient_id);

-- 4. End-to-End Cryptographic Data Flow Sessions (HIP/HIU)
-- =============================================================================
CREATE TABLE IF NOT EXISTS his_abdm_data_flow_requests (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  transaction_id VARCHAR(64) NOT NULL,
  consent_id VARCHAR(64) NOT NULL,
  role VARCHAR(16) NOT NULL CHECK (role IN ('HIP', 'HIU')),
  hiu_id VARCHAR(64) NOT NULL,
  hip_id VARCHAR(64) NOT NULL,
  peer_public_key TEXT NOT NULL,
  peer_nonce VARCHAR(128) NOT NULL,
  our_private_key TEXT NOT NULL,
  data_push_url TEXT NOT NULL,
  status VARCHAR(32) NOT NULL,
  page_count INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_abdm_df_tenant_txn UNIQUE (tenant_id, transaction_id)
);
CREATE INDEX IF NOT EXISTS idx_abdm_df_consent ON his_abdm_data_flow_requests(tenant_id, consent_id);

-- =============================================================================
-- Enable Multi-Tenant Row Level Security (RLS) on all 4 new tables
-- =============================================================================
ALTER TABLE his_abdm_gateway_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_abdm_gateway_transactions FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_abdm_gateway_transactions
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_abdm_care_contexts ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_abdm_care_contexts FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_abdm_care_contexts
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_abdm_link_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_abdm_link_requests FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_abdm_link_requests
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_abdm_data_flow_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_abdm_data_flow_requests FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_abdm_data_flow_requests
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

-- Add profile_token column to his_abha_profiles (used for ABHA card retrieval)
ALTER TABLE his_abha_profiles ADD COLUMN IF NOT EXISTS profile_token VARCHAR(128);
