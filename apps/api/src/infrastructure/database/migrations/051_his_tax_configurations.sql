-- ============================================================================
-- Migration 051: Enterprise Hospital Information System (HIS)
-- Module 27: Healthcare Tax & Statutory Tariff Configurations
-- ============================================================================
-- Description:
-- Establishes clinical GST/VAT configuration, HSN/SAC master registers,
-- statutory healthcare exemptions, inpatient room-rent thresholds, and split taxes.
--
-- Guaranteed Security:
-- 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY.
-- ============================================================================

CREATE TABLE IF NOT EXISTS his_tax_rules (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  tax_code VARCHAR(64) NOT NULL,
  tax_name VARCHAR(255) NOT NULL,
  category VARCHAR(64) NOT NULL,
  hsn_sac_code VARCHAR(32) NOT NULL,
  rate_percent NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
  is_exempt BOOLEAN NOT NULL DEFAULT false,
  bed_rent_exemption_threshold NUMERIC(10, 2) NOT NULL DEFAULT 5000.00,
  exemption_notification_ref VARCHAR(255),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_his_tax_code_tenant UNIQUE (tenant_id, tax_code)
);

CREATE INDEX IF NOT EXISTS idx_his_tax_rules_tenant_category
  ON his_tax_rules(tenant_id, category);

ALTER TABLE his_tax_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_tax_rules FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON his_tax_rules
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
