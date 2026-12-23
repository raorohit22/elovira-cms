-- Migration: 089_encryption_kms_hardening.sql
-- Hardens his_encryption_keys for envelope encryption (KMS / KEK-wrapped DEKs)
-- by removing plaintext key storage and adding wrapped DEK metadata.

ALTER TABLE his_encryption_keys
  ADD COLUMN IF NOT EXISTS wrapped_dek TEXT,
  ADD COLUMN IF NOT EXISTS kms_key_id VARCHAR(255) NOT NULL DEFAULT 'local-master-key',
  ADD COLUMN IF NOT EXISTS encryption_context JSONB NOT NULL DEFAULT '{}'::jsonb;

UPDATE his_encryption_keys
SET wrapped_dek = COALESCE(wrapped_dek, raw_key_hex, '')
WHERE wrapped_dek IS NULL;

ALTER TABLE his_encryption_keys
  ALTER COLUMN wrapped_dek SET NOT NULL;

ALTER TABLE his_encryption_keys
  DROP COLUMN IF EXISTS raw_key_hex;

CREATE INDEX IF NOT EXISTS idx_encryption_keys_tenant_active
  ON his_encryption_keys (tenant_id, key_alias, status, key_version DESC);
