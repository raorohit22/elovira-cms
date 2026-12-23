-- ============================================================================
-- Migration: 101_enterprise_document_print_export_engine.sql
-- Description:
--   - Extends `document_templates` with document_type, category, versioning,
--     status lifecycle, default flag, paper configuration, custom CSS & locale.
--   - Creates `document_template_versions`, `document_paper_presets`,
--     `document_branding_profiles`, `document_export_presets`, and
--     `document_activity_logs` with strict tenant RLS & `app_user` grants.
-- ============================================================================

-- 1. Extend Core Document Templates Registry (Module 25)
ALTER TABLE document_templates
  ADD COLUMN IF NOT EXISTS document_type VARCHAR(64),
  ADD COLUMN IF NOT EXISTS category VARCHAR(32) NOT NULL DEFAULT 'clinical',
  ADD COLUMN IF NOT EXISTS version INT NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS status VARCHAR(24) NOT NULL DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS is_default BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_system BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS paper_preset_id VARCHAR(64),
  ADD COLUMN IF NOT EXISTS paper_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS custom_css TEXT,
  ADD COLUMN IF NOT EXISTS blocks_schema JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS watermark_text VARCHAR(64),
  ADD COLUMN IF NOT EXISTS locale_code VARCHAR(32),
  ADD COLUMN IF NOT EXISTS created_by VARCHAR(64),
  ADD COLUMN IF NOT EXISTS updated_by VARCHAR(64);

CREATE INDEX IF NOT EXISTS idx_doc_templates_tenant_type_status
  ON document_templates (tenant_id, document_type, status);

CREATE UNIQUE INDEX IF NOT EXISTS uq_doc_templates_default_per_type
  ON document_templates (tenant_id, document_type)
  WHERE is_default = true AND status = 'active' AND document_type IS NOT NULL;

-- Ensure document_templates RLS allows controlled bypass_rls for seeders/migrations
DROP POLICY IF EXISTS tenant_isolation_policy ON document_templates;
CREATE POLICY tenant_isolation_policy ON document_templates
  FOR ALL
  USING (
    (tenant_id = current_setting('app.current_tenant_id', true))
    OR (current_setting('app.bypass_rls', true) = 'on')
  )
  WITH CHECK (
    (tenant_id = current_setting('app.current_tenant_id', true))
    OR (current_setting('app.bypass_rls', true) = 'on')
  );

-- 2. Immutable Template Version History
CREATE TABLE IF NOT EXISTS document_template_versions (
  id VARCHAR(64) PRIMARY KEY,
  template_id VARCHAR(64) NOT NULL REFERENCES document_templates(id) ON DELETE CASCADE,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  version INT NOT NULL,
  name VARCHAR(128) NOT NULL,
  format VARCHAR(16) NOT NULL DEFAULT 'html',
  content TEXT NOT NULL,
  header_template TEXT,
  footer_template TEXT,
  custom_css TEXT,
  paper_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  blocks_schema JSONB NOT NULL DEFAULT '{}'::jsonb,
  watermark_text VARCHAR(64),
  change_summary TEXT,
  created_by VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_doc_tpl_versions_version UNIQUE (template_id, version)
);

CREATE INDEX IF NOT EXISTS idx_doc_tpl_versions_tenant
  ON document_template_versions (tenant_id, template_id, version DESC);

-- 3. Paper Size & Thermal/Label Presets
CREATE TABLE IF NOT EXISTS document_paper_presets (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  code VARCHAR(64) NOT NULL,
  name VARCHAR(128) NOT NULL,
  category VARCHAR(32) NOT NULL DEFAULT 'standard',
  width_mm NUMERIC(10, 2) NOT NULL,
  height_mm NUMERIC(10, 2) NOT NULL,
  orientation VARCHAR(16) NOT NULL DEFAULT 'portrait',
  margin_top_mm NUMERIC(10, 2) NOT NULL DEFAULT 12,
  margin_bottom_mm NUMERIC(10, 2) NOT NULL DEFAULT 12,
  margin_left_mm NUMERIC(10, 2) NOT NULL DEFAULT 12,
  margin_right_mm NUMERIC(10, 2) NOT NULL DEFAULT 12,
  is_thermal BOOLEAN NOT NULL DEFAULT false,
  is_system BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_doc_paper_presets_code UNIQUE (tenant_id, code)
);

CREATE INDEX IF NOT EXISTS idx_doc_paper_presets_tenant
  ON document_paper_presets (tenant_id, category, is_active);

-- 4. Reusable Document & Clinic Printable Branding Profiles
CREATE TABLE IF NOT EXISTS document_branding_profiles (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  branch_id VARCHAR(64) NOT NULL DEFAULT '',
  clinic_name VARCHAR(255) NOT NULL DEFAULT 'Elovira Clinic',
  tagline VARCHAR(255) NOT NULL DEFAULT '',
  address_lines JSONB NOT NULL DEFAULT '[]'::jsonb,
  phone VARCHAR(64) NOT NULL DEFAULT '',
  email VARCHAR(128) NOT NULL DEFAULT '',
  website VARCHAR(255) NOT NULL DEFAULT '',
  registration_number VARCHAR(128) NOT NULL DEFAULT '',
  tax_id VARCHAR(128) NOT NULL DEFAULT '',
  logo_file_id VARCHAR(64),
  logo_data_url TEXT,
  primary_color VARCHAR(32) NOT NULL DEFAULT '#1d4ed8',
  accent_color VARCHAR(32) NOT NULL DEFAULT '#0f172a',
  header_layout VARCHAR(32) NOT NULL DEFAULT 'split',
  footer_layout VARCHAR(32) NOT NULL DEFAULT 'standard',
  footer_legal_text TEXT NOT NULL DEFAULT '',
  signature_label VARCHAR(128) NOT NULL DEFAULT 'Authorized Signatory',
  signature_data_url TEXT,
  stamp_data_url TEXT,
  show_qr_code BOOLEAN NOT NULL DEFAULT true,
  show_watermark_on_draft BOOLEAN NOT NULL DEFAULT true,
  updated_by VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_doc_branding_profiles_scope UNIQUE (tenant_id, branch_id)
);

CREATE INDEX IF NOT EXISTS idx_doc_branding_profiles_tenant
  ON document_branding_profiles (tenant_id, branch_id);

-- 5. Reusable Excel/CSV/Print Export Presets
CREATE TABLE IF NOT EXISTS document_export_presets (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id VARCHAR(64) NOT NULL,
  document_type VARCHAR(64) NOT NULL,
  name VARCHAR(128) NOT NULL,
  format VARCHAR(16) NOT NULL DEFAULT 'xlsx',
  columns JSONB NOT NULL DEFAULT '[]'::jsonb,
  filters JSONB NOT NULL DEFAULT '{}'::jsonb,
  csv_options JSONB NOT NULL DEFAULT '{}'::jsonb,
  excel_options JSONB NOT NULL DEFAULT '{}'::jsonb,
  paper_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_shared BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_doc_export_presets_tenant_type
  ON document_export_presets (tenant_id, document_type, user_id);

-- 6. Print, PDF & Export Activity History / Job Artifact Registry
CREATE TABLE IF NOT EXISTS document_activity_logs (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  actor_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64),
  document_type VARCHAR(64) NOT NULL,
  template_code VARCHAR(64),
  template_version INT,
  action VARCHAR(32) NOT NULL,
  format VARCHAR(16) NOT NULL,
  target_entity_type VARCHAR(64),
  target_entity_id VARCHAR(64),
  row_count INT NOT NULL DEFAULT 0,
  status VARCHAR(24) NOT NULL DEFAULT 'completed',
  file_id VARCHAR(64),
  file_name VARCHAR(255),
  mime_type VARCHAR(128),
  size_bytes BIGINT NOT NULL DEFAULT 0,
  checksum_sha256 VARCHAR(64),
  error_message TEXT,
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_doc_activity_logs_tenant_created
  ON document_activity_logs (tenant_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_doc_activity_logs_expiry
  ON document_activity_logs (expires_at)
  WHERE expires_at IS NOT NULL;

-- 7. Strict Row-Level Security across New Tables
DO $$
DECLARE
  tbl TEXT;
  doc_tables TEXT[] := ARRAY[
    'document_template_versions',
    'document_paper_presets',
    'document_branding_profiles',
    'document_export_presets',
    'document_activity_logs'
  ];
BEGIN
  FOREACH tbl IN ARRAY doc_tables LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation_policy ON %I;', tbl);
    EXECUTE format(
      'CREATE POLICY tenant_isolation_policy ON %I FOR ALL USING ((tenant_id = current_setting(''app.current_tenant_id'', true)) OR (current_setting(''app.bypass_rls'', true) = ''on'')) WITH CHECK ((tenant_id = current_setting(''app.current_tenant_id'', true)) OR (current_setting(''app.bypass_rls'', true) = ''on''));',
      tbl
    );
  END LOOP;
END $$;

-- 8. Grant Runtime Privileges to app_user
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_user') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
      document_templates,
      document_template_versions,
      document_paper_presets,
      document_branding_profiles,
      document_export_presets,
      document_activity_logs
    TO app_user;
  END IF;
END $$;
