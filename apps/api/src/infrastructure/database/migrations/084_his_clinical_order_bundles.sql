-- Migration: 084_his_clinical_order_bundles.sql
-- Module: 1-Click Doctor Order Bundles (Standard Clinical Order Sets)
-- Evidence-based order sets for Sepsis, AMI, Trauma, Dengue, and Post-Op Care

-- =============================================================================
-- 1. Clinical Order Bundle Templates
-- =============================================================================
CREATE TABLE IF NOT EXISTS his_order_bundle_templates (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  code VARCHAR(64) NOT NULL,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(64) NOT NULL CHECK (category IN ('EMERGENCY', 'CARDIOLOGY', 'CRITICAL_CARE', 'SURGICAL', 'INFECTIOUS_DISEASE', 'GENERAL')),
  description TEXT NOT NULL,
  clinical_evidence_source VARCHAR(255) NOT NULL,
  target_condition VARCHAR(128) NOT NULL,
  items_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_bundle_template_code UNIQUE (tenant_id, code)
);

CREATE INDEX IF NOT EXISTS idx_bundle_template_tenant ON his_order_bundle_templates(tenant_id);
CREATE INDEX IF NOT EXISTS idx_bundle_template_category ON his_order_bundle_templates(tenant_id, category);

ALTER TABLE his_order_bundle_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_order_bundle_templates FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_order_bundle_templates
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

-- =============================================================================
-- 2. Executed Clinical Order Bundles (Atomic Dispatches)
-- =============================================================================
CREATE TABLE IF NOT EXISTS his_executed_order_bundles (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  template_id VARCHAR(64) NOT NULL REFERENCES his_order_bundle_templates(id),
  bundle_code VARCHAR(64) NOT NULL,
  bundle_name VARCHAR(255) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_mrn VARCHAR(64) NOT NULL,
  encounter_id VARCHAR(64),
  admission_id VARCHAR(64),
  prescriber_id VARCHAR(64) NOT NULL,
  prescriber_name VARCHAR(255) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'DISPATCHED' CHECK (status IN ('DISPATCHED', 'PARTIALLY_EXECUTED', 'CANCELLED')),
  executed_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  dispatched_order_references JSONB NOT NULL DEFAULT '{}'::jsonb,
  clinical_notes TEXT,
  executed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_executed_bundle_tenant ON his_executed_order_bundles(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_executed_bundle_prescriber ON his_executed_order_bundles(tenant_id, prescriber_id);
CREATE INDEX IF NOT EXISTS idx_executed_bundle_template ON his_executed_order_bundles(tenant_id, template_id);

ALTER TABLE his_executed_order_bundles ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_executed_order_bundles FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_executed_order_bundles
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
