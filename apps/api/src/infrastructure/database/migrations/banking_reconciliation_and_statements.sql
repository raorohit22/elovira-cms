-- ============================================================================
-- Migration 020: Bank Reconciliation & Automated Financial Reporting
-- ============================================================================
-- Upstream Reference: ERPNext Accounts & Bank Clearance
-- ============================================================================

CREATE TABLE IF NOT EXISTS bank_accounts (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    account_name VARCHAR(128) NOT NULL,
    bank_name VARCHAR(128) NOT NULL,
    account_number VARCHAR(64) NOT NULL,
    gl_account_id VARCHAR(64) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'USD',
    current_balance NUMERIC(15, 4) NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bank_accounts_tenant ON bank_accounts (tenant_id);

CREATE TABLE IF NOT EXISTS bank_statements (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    bank_account_id VARCHAR(64) NOT NULL REFERENCES bank_accounts(id) ON DELETE CASCADE,
    statement_date DATE NOT NULL,
    opening_balance NUMERIC(15, 4) NOT NULL,
    closing_balance NUMERIC(15, 4) NOT NULL,
    total_lines INT NOT NULL DEFAULT 0,
    status VARCHAR(32) NOT NULL DEFAULT 'IMPORTED' CHECK (status IN ('IMPORTED', 'RECONCILED', 'PARTIALLY_RECONCILED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bank_statements_tenant_acc ON bank_statements (tenant_id, bank_account_id);

CREATE TABLE IF NOT EXISTS bank_statement_lines (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    statement_id VARCHAR(64) NOT NULL REFERENCES bank_statements(id) ON DELETE CASCADE,
    transaction_date DATE NOT NULL,
    reference_number VARCHAR(128),
    description TEXT,
    amount NUMERIC(15, 4) NOT NULL,
    matched_voucher_no VARCHAR(128),
    is_reconciled BOOLEAN NOT NULL DEFAULT FALSE,
    reconciled_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_bank_statement_lines_stmt ON bank_statement_lines (statement_id);
CREATE INDEX IF NOT EXISTS idx_bank_statement_lines_tenant ON bank_statement_lines (tenant_id, is_reconciled);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE bank_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_accounts FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS bank_accounts_tenant_isolation ON bank_accounts;
CREATE POLICY bank_accounts_tenant_isolation ON bank_accounts
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE bank_statements ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_statements FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS bank_statements_tenant_isolation ON bank_statements;
CREATE POLICY bank_statements_tenant_isolation ON bank_statements
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE bank_statement_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_statement_lines FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS bank_statement_lines_tenant_isolation ON bank_statement_lines;
CREATE POLICY bank_statement_lines_tenant_isolation ON bank_statement_lines
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));
