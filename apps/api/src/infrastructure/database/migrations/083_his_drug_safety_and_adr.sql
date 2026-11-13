-- Migration: 083_his_drug_safety_and_adr.sql
-- Module: Drug Allergies, Safety Warnings & Adverse Drug Reaction (ADR) Reporting
-- Enterprise-grade Clinical Decision Support System (CDSS) for Medication Safety

-- =============================================================================
-- 1. Clinician Safety Alert Override Logs (Audit Trail)
-- =============================================================================
CREATE TABLE IF NOT EXISTS his_drug_safety_override_logs (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  prescriber_id VARCHAR(64) NOT NULL,
  prescriber_name VARCHAR(255) NOT NULL,
  prescription_id VARCHAR(64),
  drug_code VARCHAR(64) NOT NULL,
  drug_name VARCHAR(255) NOT NULL,
  alert_type VARCHAR(32) NOT NULL CHECK (alert_type IN ('ALLERGY', 'DRUG_DRUG_INTERACTION', 'PHYSIOLOGICAL_CONTRAINDICATION', 'DOSE_LIMIT')),
  severity VARCHAR(32) NOT NULL CHECK (severity IN ('CRITICAL', 'MAJOR', 'MODERATE', 'MINOR')),
  alert_title VARCHAR(255) NOT NULL,
  alert_message TEXT NOT NULL,
  override_code VARCHAR(64) NOT NULL,
  override_reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_safety_override_tenant ON his_drug_safety_override_logs(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_safety_override_prescriber ON his_drug_safety_override_logs(tenant_id, prescriber_id);

ALTER TABLE his_drug_safety_override_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_drug_safety_override_logs FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_drug_safety_override_logs
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

-- =============================================================================
-- 2. Pharmacovigilance Adverse Drug Reaction (ADR) Reports (WHO-UMC Standards)
-- =============================================================================
CREATE TABLE IF NOT EXISTS his_adverse_drug_reactions (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_mrn VARCHAR(64) NOT NULL,
  suspected_drug_code VARCHAR(64) NOT NULL,
  suspected_drug_name VARCHAR(255) NOT NULL,
  suspected_generic_name VARCHAR(255) NOT NULL,
  suspected_batch_number VARCHAR(64),
  dosage_administered VARCHAR(64) NOT NULL,
  route VARCHAR(32) NOT NULL,
  reaction_onset_datetime TIMESTAMPTZ NOT NULL,
  reaction_description TEXT NOT NULL,
  reaction_manifestations JSONB NOT NULL DEFAULT '[]'::jsonb,
  severity VARCHAR(32) NOT NULL CHECK (severity IN ('MILD', 'MODERATE', 'SEVERE', 'LIFE_THREATENING', 'FATAL')),
  causality_who_umc VARCHAR(32) NOT NULL CHECK (causality_who_umc IN ('CERTAIN', 'PROBABLE', 'POSSIBLE', 'UNLIKELY', 'CONDITIONAL', 'UNCLASSIFIABLE')),
  outcome VARCHAR(32) NOT NULL CHECK (outcome IN ('RECOVERED', 'RECOVERING', 'NOT_RECOVERED', 'FATAL', 'PERMANENT_DISABILITY', 'UNKNOWN')),
  action_taken VARCHAR(32) NOT NULL CHECK (action_taken IN ('DRUG_WITHDRAWN', 'DOSE_REDUCED', 'DOSE_INCREASED', 'NO_CHANGE', 'NOT_APPLICABLE')),
  rechallenge_result VARCHAR(32) DEFAULT 'NOT_ATTEMPTED',
  reporter_id VARCHAR(64) NOT NULL,
  reporter_name VARCHAR(255) NOT NULL,
  reporter_role VARCHAR(64) NOT NULL,
  auto_logged_to_ehr_allergies BOOLEAN NOT NULL DEFAULT FALSE,
  reported_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_adr_patient ON his_adverse_drug_reactions(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_adr_drug ON his_adverse_drug_reactions(tenant_id, suspected_drug_code);
CREATE INDEX IF NOT EXISTS idx_adr_severity ON his_adverse_drug_reactions(tenant_id, severity);

ALTER TABLE his_adverse_drug_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_adverse_drug_reactions FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_adverse_drug_reactions
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

-- =============================================================================
-- 3. Clinical Decision Support Rule Registry (Optional dynamic rule store)
-- =============================================================================
CREATE TABLE IF NOT EXISTS his_drug_interaction_rules (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  drug_a_generic VARCHAR(128) NOT NULL,
  drug_b_generic VARCHAR(128) NOT NULL,
  severity VARCHAR(32) NOT NULL CHECK (severity IN ('CRITICAL', 'MAJOR', 'MODERATE', 'MINOR')),
  clinical_consequence TEXT NOT NULL,
  mechanism TEXT,
  management_recommendation TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_drug_pair UNIQUE (tenant_id, drug_a_generic, drug_b_generic)
);

CREATE INDEX IF NOT EXISTS idx_ddi_drugs ON his_drug_interaction_rules(tenant_id, drug_a_generic, drug_b_generic);

ALTER TABLE his_drug_interaction_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_drug_interaction_rules FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_drug_interaction_rules
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
