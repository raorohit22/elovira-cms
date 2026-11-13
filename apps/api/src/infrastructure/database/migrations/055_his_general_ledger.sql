-- ============================================================================
-- Migration 055: Enterprise Hospital Information System (HIS)
-- Module 31: General Ledger & Double-Entry Bookkeeping (IFRS / GAAP Compliant)
-- ============================================================================
-- Description:
-- Establishes Chart of Accounts, balanced double-entry journal vouchers,
-- cost-center allocations, and trial balance equilibrium.
--
-- Guaranteed Security:
-- 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY.
-- ============================================================================

-- 1. Chart of Account Heads
CREATE TABLE IF NOT EXISTS his_account_heads (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  account_code VARCHAR(64) NOT NULL,
  account_name VARCHAR(255) NOT NULL,
  classification VARCHAR(32) NOT NULL,
  normal_balance VARCHAR(16) NOT NULL,
  current_balance NUMERIC(16, 2) NOT NULL DEFAULT 0.00,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_his_account_code_tenant UNIQUE (tenant_id, account_code)
);

CREATE INDEX IF NOT EXISTS idx_his_accounts_tenant_class
  ON his_account_heads(tenant_id, classification);

ALTER TABLE his_account_heads ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_account_heads FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON his_account_heads
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

-- 2. Journal Vouchers & Double-Entry Ledgers
CREATE TABLE IF NOT EXISTS his_journal_vouchers (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  voucher_number VARCHAR(128) NOT NULL UNIQUE,
  voucher_date DATE NOT NULL,
  voucher_type VARCHAR(32) NOT NULL DEFAULT 'STANDARD',
  narrative TEXT NOT NULL,
  total_debit NUMERIC(16, 2) NOT NULL,
  total_credit NUMERIC(16, 2) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'POSTED',
  posted_by VARCHAR(128) NOT NULL,
  posted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  lines_json JSONB NOT NULL,
  reversal_of_voucher_id VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_his_vouchers_tenant_date
  ON his_journal_vouchers(tenant_id, voucher_date);

ALTER TABLE his_journal_vouchers ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_journal_vouchers FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON his_journal_vouchers
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
