-- ============================================================================
-- Migration 056: Enterprise Hospital Information System (HIS)
-- Module 32: Banking & Payment Gateway (ISO 20022 / PCI-DSS Level 1)
-- ============================================================================
-- Description:
-- Establishes hospital treasury bank accounts, electronic statement feeds (MT940),
-- automated reconciliation, and payment gateway webhook logs.
--
-- Guaranteed Security:
-- 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY.
-- ============================================================================

-- 1. Hospital Bank Accounts
CREATE TABLE IF NOT EXISTS his_hospital_bank_accounts (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  bank_name VARCHAR(255) NOT NULL,
  account_number_masked VARCHAR(64) NOT NULL,
  account_type VARCHAR(64) NOT NULL,
  ifsc_swift_code VARCHAR(64) NOT NULL,
  currency VARCHAR(8) NOT NULL DEFAULT 'INR',
  opening_balance NUMERIC(16, 2) NOT NULL DEFAULT 0.00,
  current_balance NUMERIC(16, 2) NOT NULL DEFAULT 0.00,
  unreconciled_balance NUMERIC(16, 2) NOT NULL DEFAULT 0.00,
  status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_his_bank_accounts_tenant
  ON his_hospital_bank_accounts(tenant_id, status);

ALTER TABLE his_hospital_bank_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_hospital_bank_accounts FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON his_hospital_bank_accounts
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

-- 2. Electronic Bank Statement Feeds
CREATE TABLE IF NOT EXISTS his_bank_statement_feeds (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  bank_account_id VARCHAR(64) NOT NULL REFERENCES his_hospital_bank_accounts(id) ON DELETE CASCADE,
  statement_date DATE NOT NULL,
  transaction_ref VARCHAR(128) NOT NULL,
  narration TEXT NOT NULL,
  deposit_amount NUMERIC(16, 2) NOT NULL DEFAULT 0.00,
  withdrawal_amount NUMERIC(16, 2) NOT NULL DEFAULT 0.00,
  reconciled_status VARCHAR(32) NOT NULL DEFAULT 'UNRECONCILED',
  matched_entity_id VARCHAR(64),
  reconciled_by VARCHAR(128),
  reconciled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_his_stmt_feeds_tenant_bank
  ON his_bank_statement_feeds(tenant_id, bank_account_id);

ALTER TABLE his_bank_statement_feeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_bank_statement_feeds FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON his_bank_statement_feeds
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

-- 3. Payment Gateway Webhook Audit Log
CREATE TABLE IF NOT EXISTS his_payment_gateway_webhooks (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  gateway_provider VARCHAR(64) NOT NULL,
  event_signature VARCHAR(255) NOT NULL,
  event_type VARCHAR(64) NOT NULL,
  order_id VARCHAR(128) NOT NULL,
  payment_id VARCHAR(128) NOT NULL,
  amount NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
  fee_amount NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
  tax_on_fee NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
  payload_json JSONB NOT NULL,
  processing_status VARCHAR(32) NOT NULL DEFAULT 'RECEIVED',
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_his_webhooks_tenant_order
  ON his_payment_gateway_webhooks(tenant_id, order_id);

ALTER TABLE his_payment_gateway_webhooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_payment_gateway_webhooks FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON his_payment_gateway_webhooks
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
