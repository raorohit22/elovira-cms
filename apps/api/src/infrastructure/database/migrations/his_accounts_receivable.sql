-- ============================================================================
-- Migration 053: Enterprise Hospital Information System (HIS)
-- Module 29: Accounts Receivable & Ageing Analysis (IFRS 9 / Healthcare Standard)
-- ============================================================================
-- Description:
-- Establishes patient, TPA, and corporate debtor accounts, receivable invoice registers,
-- 5-tier ageing horizons, and authorized bad-debt write-offs.
--
-- Guaranteed Security:
-- 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY.
-- ============================================================================

-- 1. Customer Debtor Accounts
CREATE TABLE IF NOT EXISTS his_ar_customer_accounts (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  account_type VARCHAR(64) NOT NULL,
  entity_id VARCHAR(64) NOT NULL,
  account_name VARCHAR(255) NOT NULL,
  credit_limit NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
  current_outstanding NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
  credit_period_days INT NOT NULL DEFAULT 30,
  status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_his_ar_accounts_tenant_type
  ON his_ar_customer_accounts(tenant_id, account_type);

ALTER TABLE his_ar_customer_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_ar_customer_accounts FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON his_ar_customer_accounts
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

-- 2. AR Invoices Ledger
CREATE TABLE IF NOT EXISTS his_ar_invoices (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  customer_account_id VARCHAR(64) NOT NULL REFERENCES his_ar_customer_accounts(id) ON DELETE CASCADE,
  invoice_id VARCHAR(64) NOT NULL,
  invoice_number VARCHAR(128) NOT NULL,
  total_amount NUMERIC(14, 2) NOT NULL,
  paid_amount NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
  balance_outstanding NUMERIC(14, 2) NOT NULL,
  due_date DATE NOT NULL,
  age_in_days INT NOT NULL DEFAULT 0,
  age_bucket VARCHAR(32) NOT NULL DEFAULT 'CURRENT',
  dunning_level INT NOT NULL DEFAULT 0,
  status VARCHAR(32) NOT NULL DEFAULT 'OPEN',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_his_ar_invoices_tenant_account
  ON his_ar_invoices(tenant_id, customer_account_id);
CREATE INDEX IF NOT EXISTS idx_his_ar_invoices_tenant_status
  ON his_ar_invoices(tenant_id, status);

ALTER TABLE his_ar_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_ar_invoices FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON his_ar_invoices
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

-- 3. Bad-Debt & Charity Care Write-Offs
CREATE TABLE IF NOT EXISTS his_ar_write_offs (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  ar_invoice_id VARCHAR(64) NOT NULL REFERENCES his_ar_invoices(id) ON DELETE CASCADE,
  customer_account_id VARCHAR(64) NOT NULL REFERENCES his_ar_customer_accounts(id) ON DELETE CASCADE,
  write_off_amount NUMERIC(14, 2) NOT NULL,
  reason VARCHAR(64) NOT NULL,
  justification TEXT NOT NULL,
  authorized_by VARCHAR(128),
  status VARCHAR(32) NOT NULL DEFAULT 'REQUESTED',
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_his_ar_writeoffs_tenant_inv
  ON his_ar_write_offs(tenant_id, ar_invoice_id);

ALTER TABLE his_ar_write_offs ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_ar_write_offs FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON his_ar_write_offs
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
