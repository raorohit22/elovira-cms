-- Migration: 074_his_white_labelling.sql
-- Module 50: Healthcare White Labelling & Hospital Branding

CREATE TABLE IF NOT EXISTS his_hospital_branding (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  hospital_name VARCHAR(255) NOT NULL,
  tagline VARCHAR(255) NOT NULL,
  logo_url VARCHAR(512) NOT NULL,
  favicon_url VARCHAR(512) NOT NULL,
  primary_color_hex VARCHAR(16) NOT NULL DEFAULT '#0284c7',
  secondary_color_hex VARCHAR(16) NOT NULL DEFAULT '#0f172a',
  accent_color_hex VARCHAR(16) NOT NULL DEFAULT '#38bdf8',
  custom_domain VARCHAR(255),
  theme_mode VARCHAR(16) NOT NULL DEFAULT 'LIGHT',
  prescription_header_html TEXT NOT NULL,
  invoice_footer_html TEXT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_branding_tenant UNIQUE (tenant_id)
);

CREATE TABLE IF NOT EXISTS his_custom_clinical_templates (
  id VARCHAR(128) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  template_type VARCHAR(64) NOT NULL,
  header_image_url VARCHAR(512),
  footer_legal_text TEXT,
  custom_css TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_template_type_tenant UNIQUE (tenant_id, template_type)
);

-- RLS
ALTER TABLE his_hospital_branding ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_hospital_branding FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_hospital_branding
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_custom_clinical_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_custom_clinical_templates FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_custom_clinical_templates
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
