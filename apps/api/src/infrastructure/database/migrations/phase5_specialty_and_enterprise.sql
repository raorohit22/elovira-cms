-- ============================================================================
-- Migration: 093_phase5_specialty_and_enterprise.sql
-- Description: Phase 5 specialty clinical alignment, multi-location branches,
--              persistent tenant localization settings, and customization metadata.
-- ============================================================================

-- 1. Align specialty clinical tables with cln_branches (drop legacy his_branches FKs)
ALTER TABLE his_clinical_assessments
  DROP CONSTRAINT IF EXISTS his_clinical_assessments_branch_id_fkey;
ALTER TABLE his_clinical_assessments
  ALTER COLUMN branch_id DROP NOT NULL;

ALTER TABLE his_clinical_insights
  DROP CONSTRAINT IF EXISTS his_clinical_insights_branch_id_fkey;
ALTER TABLE his_clinical_insights
  ALTER COLUMN branch_id DROP NOT NULL;

ALTER TABLE his_clinical_quality_benchmarks
  DROP CONSTRAINT IF EXISTS his_clinical_quality_benchmarks_branch_id_fkey;
ALTER TABLE his_clinical_quality_benchmarks
  ALTER COLUMN branch_id DROP NOT NULL;

-- 2. Enrich cln_branches with full enterprise multi-location & geofence attributes
ALTER TABLE cln_branches
  ADD COLUMN IF NOT EXISTS location_type VARCHAR(32) NOT NULL DEFAULT 'Both',
  ADD COLUMN IF NOT EXISTS address2 VARCHAR(255),
  ADD COLUMN IF NOT EXISTS country VARCHAR(128) DEFAULT 'United States',
  ADD COLUMN IF NOT EXISTS state VARCHAR(128),
  ADD COLUMN IF NOT EXISTS city VARCHAR(128),
  ADD COLUMN IF NOT EXISTS pincode VARCHAR(32),
  ADD COLUMN IF NOT EXISTS latitude NUMERIC(10, 7),
  ADD COLUMN IF NOT EXISTS longitude NUMERIC(10, 7),
  ADD COLUMN IF NOT EXISTS geofence_radius_meters INT NOT NULL DEFAULT 250,
  ADD COLUMN IF NOT EXISTS is_default BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS image_url TEXT;

UPDATE cln_branches
SET is_default = true
WHERE code = 'BR-MAIN' AND is_default = false;

-- 3. Add active status flag on custom field definitions
ALTER TABLE custom_field_definitions
  ADD COLUMN IF NOT EXISTS status VARCHAR(32) NOT NULL DEFAULT 'Active';

-- 4. Tenant-wide localization & regional formatting preferences
CREATE TABLE IF NOT EXISTS tenant_localization_settings (
  tenant_id VARCHAR(64) PRIMARY KEY REFERENCES tenants(id) ON DELETE CASCADE,
  active_locale VARCHAR(32) NOT NULL DEFAULT 'en-US',
  timezone VARCHAR(128) NOT NULL DEFAULT '(+5:30) GMT',
  start_week_on VARCHAR(16) NOT NULL DEFAULT 'Monday',
  date_format VARCHAR(32) NOT NULL DEFAULT 'YYYY-MM-DD',
  time_format VARCHAR(32) NOT NULL DEFAULT '24 Hours',
  default_currency VARCHAR(16) NOT NULL DEFAULT 'USD',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE tenant_localization_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_localization_settings FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON tenant_localization_settings;
CREATE POLICY tenant_isolation_policy ON tenant_localization_settings
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

-- 5. Link branches cleanly to geo_zones when branch_id metadata is used
ALTER TABLE geo_zones
  ADD COLUMN IF NOT EXISTS branch_id VARCHAR(64);
CREATE INDEX IF NOT EXISTS idx_geo_zones_branch ON geo_zones(tenant_id, branch_id);
