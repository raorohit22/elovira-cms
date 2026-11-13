-- Migration: 071_his_multilingual.sql
-- Module 47: Healthcare Multilingual User Interface & Data

CREATE TABLE IF NOT EXISTS his_translations (
  id VARCHAR(128) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  namespace VARCHAR(32) NOT NULL,
  translation_key VARCHAR(128) NOT NULL,
  locale VARCHAR(16) NOT NULL,
  translated_text TEXT NOT NULL,
  is_medical_approved BOOLEAN NOT NULL DEFAULT FALSE,
  approved_by VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_trans_key_locale UNIQUE (tenant_id, namespace, translation_key, locale)
);

CREATE TABLE IF NOT EXISTS his_localized_clinical_terms (
  id VARCHAR(128) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  concept_code VARCHAR(64) NOT NULL,
  source_language VARCHAR(16) NOT NULL DEFAULT 'en',
  target_locale VARCHAR(16) NOT NULL,
  localized_display VARCHAR(255) NOT NULL,
  clinical_synonyms JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_standard_term BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_clinical_term_loc UNIQUE (tenant_id, concept_code, target_locale)
);

-- RLS
ALTER TABLE his_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_translations FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_translations
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_localized_clinical_terms ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_localized_clinical_terms FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_localized_clinical_terms
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
