-- Migration: 069_his_data_encryption.sql
-- Module 45: Healthcare Data & Medical Image Encryption

CREATE TABLE IF NOT EXISTS his_encryption_keys (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  key_alias VARCHAR(128) NOT NULL,
  algorithm VARCHAR(64) NOT NULL DEFAULT 'AES-256-GCM',
  key_version INT NOT NULL DEFAULT 1,
  raw_key_hex VARCHAR(255) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
  activated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  rotated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_key_alias_version UNIQUE (tenant_id, key_alias, key_version)
);

CREATE TABLE IF NOT EXISTS his_encrypted_data_catalog (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  entity_type VARCHAR(64) NOT NULL,
  entity_id VARCHAR(64) NOT NULL,
  field_name VARCHAR(128) NOT NULL,
  key_id VARCHAR(64) NOT NULL,
  key_version INT NOT NULL DEFAULT 1,
  sensitivity_level VARCHAR(64) NOT NULL,
  ciphertext TEXT NOT NULL,
  initialization_vector VARCHAR(128) NOT NULL,
  auth_tag VARCHAR(128) NOT NULL,
  encrypted_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS his_decryption_audit_logs (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  data_id VARCHAR(64) NOT NULL,
  entity_type VARCHAR(64) NOT NULL,
  entity_id VARCHAR(64) NOT NULL,
  accessed_by VARCHAR(64) NOT NULL,
  user_role VARCHAR(64) NOT NULL,
  access_reason TEXT NOT NULL,
  ip_address VARCHAR(64),
  timestamp TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RLS
ALTER TABLE his_encryption_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_encryption_keys FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_encryption_keys
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_encrypted_data_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_encrypted_data_catalog FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_encrypted_data_catalog
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_decryption_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_decryption_audit_logs FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_decryption_audit_logs
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
