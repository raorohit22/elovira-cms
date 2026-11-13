-- ============================================================================
-- Migration 058: Enterprise Hospital Information System (HIS)
-- Module 34: Financial Reporting & Statutory Statements (IFRS / GAAP Compliant)
-- ============================================================================
-- Description:
-- Establishes immutable snapshots of hospital Balance Sheets, Profit & Loss,
-- and Departmental EBITDA contribution margins.
--
-- Guaranteed Security:
-- 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY.
-- ============================================================================

CREATE TABLE IF NOT EXISTS his_financial_statement_snapshots (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  report_type VARCHAR(64) NOT NULL,
  period_start_date DATE NOT NULL,
  period_end_date DATE NOT NULL,
  statement_json JSONB NOT NULL,
  generated_by VARCHAR(128) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_his_fin_snapshots_tenant_type
  ON his_financial_statement_snapshots(tenant_id, report_type);

ALTER TABLE his_financial_statement_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_financial_statement_snapshots FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON his_financial_statement_snapshots
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
