-- Migration: 062_his_supplier_management.sql
-- Module 38: Healthcare Supplier Management & Quality Governance
-- WHO-GMP, ISO 13485 Certification, Performance Evaluations & Blacklisting

CREATE TABLE IF NOT EXISTS his_healthcare_suppliers (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  vendor_code VARCHAR(64) NOT NULL,
  company_name VARCHAR(255) NOT NULL,
  category VARCHAR(64) NOT NULL,
  contact_person VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(64) NOT NULL,
  gstin VARCHAR(64) NOT NULL,
  drug_license_number VARCHAR(128),
  payment_terms VARCHAR(32) NOT NULL DEFAULT 'NET_30',
  tier VARCHAR(32) NOT NULL DEFAULT 'TIER_B_APPROVED',
  rating_score NUMERIC(3, 2) NOT NULL DEFAULT 3.50,
  blacklist_status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_supplier_vendor_code UNIQUE (tenant_id, vendor_code)
);

CREATE TABLE IF NOT EXISTS his_supplier_certifications (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  supplier_id VARCHAR(64) NOT NULL REFERENCES his_healthcare_suppliers(id) ON DELETE CASCADE,
  cert_type VARCHAR(64) NOT NULL,
  certificate_number VARCHAR(128) NOT NULL,
  issuing_body VARCHAR(255) NOT NULL,
  valid_from DATE NOT NULL,
  valid_until DATE NOT NULL,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  verified_by VARCHAR(64),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS his_supplier_evaluations (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  supplier_id VARCHAR(64) NOT NULL REFERENCES his_healthcare_suppliers(id) ON DELETE CASCADE,
  evaluation_period VARCHAR(32) NOT NULL,
  quality_score NUMERIC(5, 2) NOT NULL,
  delivery_score NUMERIC(5, 2) NOT NULL,
  pricing_score NUMERIC(5, 2) NOT NULL,
  cold_chain_score NUMERIC(5, 2) NOT NULL,
  composite_rating NUMERIC(3, 2) NOT NULL,
  assigned_tier VARCHAR(32) NOT NULL,
  evaluated_by VARCHAR(64) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS his_supplier_blacklist_audits (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  supplier_id VARCHAR(64) NOT NULL REFERENCES his_healthcare_suppliers(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  action_taken VARCHAR(32) NOT NULL,
  authorized_by VARCHAR(64) NOT NULL,
  regulatory_incident_report_ref VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RLS Enforcement
ALTER TABLE his_healthcare_suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_healthcare_suppliers FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_healthcare_suppliers
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_supplier_certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_supplier_certifications FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_supplier_certifications
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_supplier_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_supplier_evaluations FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_supplier_evaluations
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_supplier_blacklist_audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_supplier_blacklist_audits FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_supplier_blacklist_audits
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
