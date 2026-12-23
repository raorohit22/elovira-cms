-- Migration: 065_his_visitors_management.sql
-- Module 40: Healthcare Visitors Management & Access Control
-- Visitor Registration, Screening, Pass Issuance & Ward Tracking

CREATE TABLE IF NOT EXISTS his_visitor_registrations (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  visitor_name VARCHAR(255) NOT NULL,
  id_document_type VARCHAR(32) NOT NULL,
  id_document_number VARCHAR(128) NOT NULL,
  contact_phone VARCHAR(20) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_mrn VARCHAR(64) NOT NULL,
  relationship VARCHAR(64) NOT NULL,
  ward_id VARCHAR(64) NOT NULL,
  ward_name VARCHAR(128) NOT NULL,
  bed_number VARCHAR(16) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS his_visitor_passes (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  visitor_registration_id VARCHAR(64) NOT NULL REFERENCES his_visitor_registrations(id),
  pass_number VARCHAR(64) NOT NULL,
  access_level VARCHAR(32) NOT NULL DEFAULT 'GENERAL',
  status VARCHAR(32) NOT NULL DEFAULT 'ISSUED',
  screening_outcome VARCHAR(32) NOT NULL,
  screening_responses_json JSONB,
  check_in_at TIMESTAMPTZ,
  check_out_at TIMESTAMPTZ,
  valid_from TIMESTAMPTZ NOT NULL,
  valid_until TIMESTAMPTZ NOT NULL,
  issued_by VARCHAR(64) NOT NULL,
  revocation_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_visitor_pass_number UNIQUE (tenant_id, pass_number)
);

-- RLS Enforcement
ALTER TABLE his_visitor_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_visitor_registrations FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_visitor_registrations
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_visitor_passes ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_visitor_passes FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_visitor_passes
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
