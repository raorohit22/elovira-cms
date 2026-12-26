-- ============================================================================
-- Migration: enterprise_mdm_master_data_center.sql
-- Description:
--   Enterprise Master Data Management (MDM) Center Schema, Upgrades & Backfill
--   - Extends `reference_tables` and `reference_items` with category, icons,
--     lifecycle status, shared-platform flags, and hierarchical lookups
--   - Enhances Geographic hierarchy (`cln_countries`, `cln_states`, `cln_cities`,
--     and new `cln_pincodes`) with ISO/phone/state codes & foreign keys
--   - Enhances Healthcare (`cln_specializations`, `hr_departments`, `hr_designations`)
--   - Activates `cln_terminology_concepts` & adds `cln_procedures_catalog`
--   - Adds `cln_lab_reference_ranges` & normalizes `cln_lab_tests` taxonomy columns
--   - Extends `cat_uoms`, `cln_pharmacy_items`, and `his_healthcare_suppliers`
--   - Promotes `finance.payment_methods`, `finance.expense_categories`, and
--     `clinic.cancellation_reasons` from `system_settings` JSON blobs into
--     normalized RLS-protected relational tables + adds `cln_insurance_providers`
--   - Applies strict FORCE ROW LEVEL SECURITY (with global-shared read support
--     for curated system reference datasets) and `app_user` runtime grants
-- ============================================================================

-- 1. Upgrade Generic MDM / Reference Tables Engine
ALTER TABLE reference_tables
  ADD COLUMN IF NOT EXISTS category VARCHAR(64) NOT NULL DEFAULT 'general',
  ADD COLUMN IF NOT EXISTS icon VARCHAR(64),
  ADD COLUMN IF NOT EXISTS is_system BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_global_shared BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE reference_items
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS status VARCHAR(32) NOT NULL DEFAULT 'Active',
  ADD COLUMN IF NOT EXISTS is_global_shared BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS created_by VARCHAR(64),
  ADD COLUMN IF NOT EXISTS updated_by VARCHAR(64);

CREATE INDEX IF NOT EXISTS idx_ref_items_parent
  ON reference_items (tenant_id, table_code, parent_code)
  WHERE parent_code IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_ref_items_shared
  ON reference_items (table_code, is_global_shared, is_active)
  WHERE is_global_shared = true;

-- 2. Geographic Hierarchy Enhancements
ALTER TABLE cln_countries
  ADD COLUMN IF NOT EXISTS iso_alpha3 VARCHAR(8),
  ADD COLUMN IF NOT EXISTS phone_code VARCHAR(16),
  ADD COLUMN IF NOT EXISTS is_global_shared BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE cln_states
  ADD COLUMN IF NOT EXISTS state_code VARCHAR(32),
  ADD COLUMN IF NOT EXISTS country_id VARCHAR(64) REFERENCES cln_countries(id) ON DELETE RESTRICT,
  ADD COLUMN IF NOT EXISTS is_global_shared BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE cln_cities
  ADD COLUMN IF NOT EXISTS state_id VARCHAR(64) REFERENCES cln_states(id) ON DELETE RESTRICT,
  ADD COLUMN IF NOT EXISTS district_name VARCHAR(128),
  ADD COLUMN IF NOT EXISTS postal_code VARCHAR(32),
  ADD COLUMN IF NOT EXISTS is_global_shared BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS cln_pincodes (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  code VARCHAR(32) NOT NULL,
  area_name VARCHAR(160) NOT NULL,
  district_name VARCHAR(128),
  city_id VARCHAR(64) REFERENCES cln_cities(id) ON DELETE RESTRICT,
  city_name VARCHAR(128) NOT NULL,
  state_name VARCHAR(128),
  country_code VARCHAR(16) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'Active',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cln_pincodes_tenant_code UNIQUE (tenant_id, country_code, code, area_name)
);

CREATE INDEX IF NOT EXISTS idx_cln_pincodes_lookup
  ON cln_pincodes (tenant_id, country_code, state_name, city_name, is_active);

-- 3. Healthcare & Workforce Reference Enhancements
ALTER TABLE cln_specializations
  ADD COLUMN IF NOT EXISTS code VARCHAR(64),
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;

UPDATE cln_specializations
SET code = UPPER(REGEXP_REPLACE(TRIM(name), '[^A-Za-z0-9]+', '_', 'g'))
WHERE code IS NULL AND name IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_cln_specializations_tenant_code
  ON cln_specializations (tenant_id, UPPER(code))
  WHERE code IS NOT NULL;

ALTER TABLE hr_departments
  ADD COLUMN IF NOT EXISTS code VARCHAR(64),
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;

UPDATE hr_departments
SET code = UPPER(REGEXP_REPLACE(TRIM(department_name), '[^A-Za-z0-9]+', '_', 'g'))
WHERE code IS NULL AND department_name IS NOT NULL;

ALTER TABLE hr_designations
  ADD COLUMN IF NOT EXISTS code VARCHAR(64),
  ADD COLUMN IF NOT EXISTS department_id VARCHAR(64) REFERENCES hr_departments(id) ON DELETE RESTRICT,
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;

UPDATE hr_designations
SET code = UPPER(REGEXP_REPLACE(TRIM(name), '[^A-Za-z0-9]+', '_', 'g'))
WHERE code IS NULL AND name IS NOT NULL;

-- 4. Clinical Terminology & Procedures Catalog
ALTER TABLE cln_terminology_concepts
  ADD COLUMN IF NOT EXISTS parent_code VARCHAR(64),
  ADD COLUMN IF NOT EXISTS status VARCHAR(32) NOT NULL DEFAULT 'Active',
  ADD COLUMN IF NOT EXISTS is_global_shared BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE TABLE IF NOT EXISTS cln_procedures_catalog (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  code VARCHAR(64) NOT NULL,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(64) NOT NULL DEFAULT 'OUTPATIENT',
  snomed_cpt_code VARCHAR(64),
  specialty_name VARCHAR(128),
  default_duration_minutes INT NOT NULL DEFAULT 30 CHECK (default_duration_minutes > 0),
  base_price NUMERIC(14,4) NOT NULL DEFAULT 0.0000 CHECK (base_price >= 0),
  description TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'Active',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cln_procedures_catalog_code UNIQUE (tenant_id, code)
);

CREATE INDEX IF NOT EXISTS idx_cln_proc_catalog_tenant
  ON cln_procedures_catalog (tenant_id, category, is_active);

-- 5. Laboratory Catalog & Age/Sex Stratified Reference Ranges
ALTER TABLE cln_lab_tests
  ADD COLUMN IF NOT EXISTS test_category_code VARCHAR(64),
  ADD COLUMN IF NOT EXISTS specimen_type_code VARCHAR(64),
  ADD COLUMN IF NOT EXISTS uom_code VARCHAR(32),
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS status VARCHAR(32) NOT NULL DEFAULT 'Active',
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP;

UPDATE cln_lab_tests
SET test_category_code = UPPER(REGEXP_REPLACE(TRIM(category), '[^A-Za-z0-9]+', '_', 'g'))
WHERE test_category_code IS NULL AND category IS NOT NULL;

UPDATE cln_lab_tests
SET specimen_type_code = UPPER(REGEXP_REPLACE(TRIM(specimen_type), '[^A-Za-z0-9]+', '_', 'g'))
WHERE specimen_type_code IS NULL AND specimen_type IS NOT NULL;

UPDATE cln_lab_tests
SET uom_code = TRIM(units)
WHERE uom_code IS NULL AND units IS NOT NULL;

CREATE TABLE IF NOT EXISTS cln_lab_reference_ranges (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  lab_test_id VARCHAR(64) NOT NULL REFERENCES cln_lab_tests(id) ON DELETE CASCADE,
  age_group VARCHAR(64) NOT NULL DEFAULT 'ADULT',
  sex VARCHAR(16) NOT NULL DEFAULT 'ANY' CHECK (sex IN ('ANY', 'MALE', 'FEMALE')),
  min_age_years INT,
  max_age_years INT,
  min_value NUMERIC(14,4),
  max_value NUMERIC(14,4),
  critical_low NUMERIC(14,4),
  critical_high NUMERIC(14,4),
  unit VARCHAR(32),
  reference_text TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'Active',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_cln_lab_ref_ranges_test
  ON cln_lab_reference_ranges (tenant_id, lab_test_id, is_active);

-- 6. Medical Catalog, UOMs & Suppliers Upgrades
ALTER TABLE cat_uoms
  ADD COLUMN IF NOT EXISTS status VARCHAR(32) NOT NULL DEFAULT 'Active',
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS is_global_shared BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE cln_pharmacy_items
  ADD COLUMN IF NOT EXISTS drug_category_code VARCHAR(64),
  ADD COLUMN IF NOT EXISTS route_code VARCHAR(64) DEFAULT 'ORAL',
  ADD COLUMN IF NOT EXISTS supplier_id VARCHAR(64) REFERENCES his_healthcare_suppliers(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS manufacturer_name VARCHAR(255),
  ADD COLUMN IF NOT EXISTS status VARCHAR(32) NOT NULL DEFAULT 'Active';

ALTER TABLE his_healthcare_suppliers
  ADD COLUMN IF NOT EXISTS category_code VARCHAR(64),
  ADD COLUMN IF NOT EXISTS address TEXT,
  ADD COLUMN IF NOT EXISTS city VARCHAR(128),
  ADD COLUMN IF NOT EXISTS country VARCHAR(128),
  ADD COLUMN IF NOT EXISTS contract_date DATE,
  ADD COLUMN IF NOT EXISTS status VARCHAR(32) NOT NULL DEFAULT 'Active';

UPDATE his_healthcare_suppliers
SET category_code = UPPER(REGEXP_REPLACE(TRIM(category), '[^A-Za-z0-9]+', '_', 'g'))
WHERE category_code IS NULL AND category IS NOT NULL;

-- 7. Normalized Financial & Service Master Tables (Promoting Settings JSON Blobs)
CREATE TABLE IF NOT EXISTS cln_payment_methods (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  code VARCHAR(64) NOT NULL,
  name VARCHAR(128) NOT NULL,
  method_type VARCHAR(64) NOT NULL DEFAULT 'GENERAL',
  requires_reference BOOLEAN NOT NULL DEFAULT false,
  is_system BOOLEAN NOT NULL DEFAULT false,
  description TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'Active',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cln_payment_methods_code UNIQUE (tenant_id, code)
);

CREATE TABLE IF NOT EXISTS cln_expense_categories (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  code VARCHAR(64) NOT NULL,
  name VARCHAR(128) NOT NULL,
  description TEXT,
  gl_account_code VARCHAR(64),
  status VARCHAR(32) NOT NULL DEFAULT 'Active',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cln_expense_categories_code UNIQUE (tenant_id, code)
);

CREATE TABLE IF NOT EXISTS cln_insurance_providers (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  code VARCHAR(64) NOT NULL,
  name VARCHAR(255) NOT NULL,
  payer_type VARCHAR(64) NOT NULL DEFAULT 'PRIVATE_INSURER',
  phone VARCHAR(64),
  email VARCHAR(128),
  portal_url VARCHAR(255),
  claim_turnaround_days INT NOT NULL DEFAULT 14 CHECK (claim_turnaround_days >= 0),
  coverage_notes TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'Active',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cln_insurance_providers_code UNIQUE (tenant_id, code)
);

CREATE TABLE IF NOT EXISTS cln_cancellation_reasons (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  code VARCHAR(64) NOT NULL,
  reason VARCHAR(255) NOT NULL,
  applies_to VARCHAR(64) NOT NULL DEFAULT 'APPOINTMENT',
  is_required BOOLEAN NOT NULL DEFAULT true,
  status VARCHAR(32) NOT NULL DEFAULT 'Active',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cln_cancellation_reasons_code UNIQUE (tenant_id, code)
);

-- 8. Safe Relational Parent Backfills & `system_settings` JSON Blob Migration
DO $$
DECLARE
  setting_rec RECORD;
  elem JSONB;
  v_code TEXT;
  v_name TEXT;
  v_status TEXT;
BEGIN
  PERFORM set_config('app.bypass_rls', 'on', true);

  -- Link states to parent country records where matching country_code exists
  UPDATE cln_states s
  SET country_id = c.id
  FROM cln_countries c
  WHERE c.tenant_id = s.tenant_id
    AND UPPER(c.code) = UPPER(s.country_code)
    AND s.country_id IS NULL;

  -- Link cities to parent state records where matching state_name exists
  UPDATE cln_cities ct
  SET state_id = s.id
  FROM cln_states s
  WHERE s.tenant_id = ct.tenant_id
    AND UPPER(s.country_code) = UPPER(ct.country_code)
    AND LOWER(s.name) = LOWER(ct.state_name)
    AND ct.state_id IS NULL;

  -- Link designations to department records where department name matches
  UPDATE hr_designations d
  SET department_id = dep.id
  FROM hr_departments dep
  WHERE dep.tenant_id = d.tenant_id
    AND LOWER(dep.department_name) = LOWER(d.department)
    AND d.department_id IS NULL;

  -- Idempotently migrate `finance.expense_categories` JSON arrays
  FOR setting_rec IN
    SELECT tenant_id, value FROM system_settings
    WHERE key = 'finance.expense_categories' AND is_encrypted = false AND jsonb_typeof(value) = 'array'
  LOOP
    FOR elem IN SELECT jsonb_array_elements(setting_rec.value) LOOP
      v_name := COALESCE(NULLIF(TRIM(elem->>'name'), ''), 'General Expense');
      v_code := UPPER(REGEXP_REPLACE(COALESCE(NULLIF(TRIM(elem->>'code'), ''), v_name), '[^A-Za-z0-9]+', '_', 'g'));
      v_status := COALESCE(NULLIF(TRIM(elem->>'status'), ''), 'Active');
      INSERT INTO cln_expense_categories (id, tenant_id, code, name, status, is_active)
      VALUES (
        COALESCE(NULLIF(TRIM(elem->>'id'), ''), 'cat_' || md5(setting_rec.tenant_id || ':' || v_code)),
        setting_rec.tenant_id,
        v_code,
        v_name,
        v_status,
        LOWER(v_status) = 'active'
      )
      ON CONFLICT (tenant_id, code) DO NOTHING;
    END LOOP;
  END LOOP;

  -- Idempotently migrate `finance.payment_methods` JSON arrays
  FOR setting_rec IN
    SELECT tenant_id, value FROM system_settings
    WHERE key = 'finance.payment_methods' AND is_encrypted = false AND jsonb_typeof(value) = 'array'
  LOOP
    FOR elem IN SELECT jsonb_array_elements(setting_rec.value) LOOP
      v_name := COALESCE(NULLIF(TRIM(elem->>'name'), ''), 'Cash Counter');
      v_code := UPPER(REGEXP_REPLACE(COALESCE(NULLIF(TRIM(elem->>'code'), ''), v_name), '[^A-Za-z0-9]+', '_', 'g'));
      v_status := COALESCE(NULLIF(TRIM(elem->>'status'), ''), 'Active');
      INSERT INTO cln_payment_methods (id, tenant_id, code, name, status, is_active)
      VALUES (
        COALESCE(NULLIF(TRIM(elem->>'id'), ''), 'pm_' || md5(setting_rec.tenant_id || ':' || v_code)),
        setting_rec.tenant_id,
        v_code,
        v_name,
        v_status,
        LOWER(v_status) = 'active'
      )
      ON CONFLICT (tenant_id, code) DO NOTHING;
    END LOOP;
  END LOOP;

  -- Idempotently migrate `clinic.cancellation_reasons` JSON arrays
  FOR setting_rec IN
    SELECT tenant_id, value FROM system_settings
    WHERE key = 'clinic.cancellation_reasons' AND is_encrypted = false AND jsonb_typeof(value) = 'array'
  LOOP
    FOR elem IN SELECT jsonb_array_elements(setting_rec.value) LOOP
      v_name := COALESCE(NULLIF(TRIM(elem->>'reason'), ''), 'Schedule Change');
      v_code := UPPER(REGEXP_REPLACE(LEFT(v_name, 48), '[^A-Za-z0-9]+', '_', 'g'));
      v_status := COALESCE(NULLIF(TRIM(elem->>'status'), ''), 'Active');
      INSERT INTO cln_cancellation_reasons (id, tenant_id, code, reason, is_required, status, is_active)
      VALUES (
        COALESCE(NULLIF(TRIM(elem->>'id'), ''), 'cr_' || md5(setting_rec.tenant_id || ':' || v_code)),
        setting_rec.tenant_id,
        v_code,
        v_name,
        COALESCE((elem->>'isRequired')::boolean, true),
        v_status,
        LOWER(v_status) = 'active'
      )
      ON CONFLICT (tenant_id, code) DO NOTHING;
    END LOOP;
  END LOOP;
END $$;

-- 9. Strict Tenant-Scoped RLS on New Master Tables + app_user Grants
DO $$
DECLARE
  tbl TEXT;
  tenant_only_tables TEXT[] := ARRAY[
    'cln_pincodes',
    'cln_procedures_catalog',
    'cln_lab_reference_ranges',
    'cln_payment_methods',
    'cln_expense_categories',
    'cln_insurance_providers',
    'cln_cancellation_reasons'
  ];
  shared_capable_tables TEXT[] := ARRAY[
    'reference_tables',
    'reference_items',
    'cat_uoms',
    'cln_countries',
    'cln_states',
    'cln_cities',
    'cln_terminology_concepts'
  ];
BEGIN
  FOREACH tbl IN ARRAY tenant_only_tables LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation_policy ON %I;', tbl);
    EXECUTE format(
      'CREATE POLICY tenant_isolation_policy ON %I
       FOR ALL
       USING ((tenant_id = current_setting(''app.current_tenant_id'', true)) OR (current_setting(''app.bypass_rls'', true) = ''on''))
       WITH CHECK ((tenant_id = current_setting(''app.current_tenant_id'', true)) OR (current_setting(''app.bypass_rls'', true) = ''on''));',
      tbl
    );
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_user') THEN
      EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE %I TO app_user;', tbl);
    END IF;
  END LOOP;

  -- Platform-shared reference tables allow cross-tenant SELECT for curated `system` shared datasets
  -- while strictly isolating INSERT / UPDATE / DELETE to the caller's own tenant_id.
  FOREACH tbl IN ARRAY shared_capable_tables LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation_policy ON %I;', tbl);
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I;', tbl || '_tenant_isolation', tbl);
    EXECUTE format('DROP POLICY IF EXISTS tenant_shared_select_policy ON %I;', tbl);
    EXECUTE format('DROP POLICY IF EXISTS tenant_write_insert_policy ON %I;', tbl);
    EXECUTE format('DROP POLICY IF EXISTS tenant_write_update_policy ON %I;', tbl);
    EXECUTE format('DROP POLICY IF EXISTS tenant_write_delete_policy ON %I;', tbl);

    EXECUTE format(
      'CREATE POLICY tenant_shared_select_policy ON %I
       FOR SELECT
       USING (
         (tenant_id = current_setting(''app.current_tenant_id'', true))
         OR (is_global_shared = true AND tenant_id = ''system'')
         OR (current_setting(''app.bypass_rls'', true) = ''on'')
       );',
      tbl
    );
    EXECUTE format(
      'CREATE POLICY tenant_write_insert_policy ON %I
       FOR INSERT
       WITH CHECK (
         (tenant_id = current_setting(''app.current_tenant_id'', true))
         OR (current_setting(''app.bypass_rls'', true) = ''on'')
       );',
      tbl
    );
    EXECUTE format(
      'CREATE POLICY tenant_write_update_policy ON %I
       FOR UPDATE
       USING (
         (tenant_id = current_setting(''app.current_tenant_id'', true))
         OR (current_setting(''app.bypass_rls'', true) = ''on'')
       )
       WITH CHECK (
         (tenant_id = current_setting(''app.current_tenant_id'', true))
         OR (current_setting(''app.bypass_rls'', true) = ''on'')
       );',
      tbl
    );
    EXECUTE format(
      'CREATE POLICY tenant_write_delete_policy ON %I
       FOR DELETE
       USING (
         (tenant_id = current_setting(''app.current_tenant_id'', true))
         OR (current_setting(''app.bypass_rls'', true) = ''on'')
       );',
      tbl
    );
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_user') THEN
      EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE %I TO app_user;', tbl);
    END IF;
  END LOOP;
END $$;
