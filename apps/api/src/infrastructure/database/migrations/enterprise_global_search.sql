-- ============================================================================
-- Migration: enterprise_global_search.sql
-- Description:
--   - Creates `user_search_history` and `user_recent_records` tables with strict
--     multi-tenant & user-scoped Row-Level Security (`FORCE ROW LEVEL SECURITY`)
--     and `app_user` runtime grants.
--   - Safely enables `pg_trgm` when permitted and creates B-tree prefix + optional
--     GIN trigram indexes across verified searchable clinic & IAM entities.
-- ============================================================================

-- 1. Optional pg_trgm extension (gracefully skipped on unprivileged DB roles)
DO $$
BEGIN
  CREATE EXTENSION IF NOT EXISTS pg_trgm;
EXCEPTION
  WHEN insufficient_privilege OR undefined_file OR feature_not_supported THEN
    NULL;
END $$;

-- 2. User-Scoped Search History Table
CREATE TABLE IF NOT EXISTS user_search_history (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  query_text VARCHAR(240) NOT NULL,
  normalized_query VARCHAR(240) NOT NULL,
  category VARCHAR(32) NOT NULL DEFAULT 'all',
  filters_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  result_count INT NOT NULL DEFAULT 0,
  searched_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_user_search_history_entry UNIQUE (tenant_id, user_id, normalized_query, category)
);

CREATE INDEX IF NOT EXISTS idx_user_search_history_lookup
  ON user_search_history (tenant_id, user_id, searched_at DESC);

-- 3. User-Scoped Recently Viewed Records Table (Permission-Gated Replay)
CREATE TABLE IF NOT EXISTS user_recent_records (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  entity_type VARCHAR(64) NOT NULL,
  entity_id VARCHAR(128) NOT NULL,
  category VARCHAR(32) NOT NULL,
  title VARCHAR(255) NOT NULL,
  subtitle VARCHAR(255),
  code VARCHAR(96),
  status VARCHAR(64),
  href VARCHAR(512) NOT NULL,
  required_permissions TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  viewed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_user_recent_records_entry UNIQUE (tenant_id, user_id, entity_type, entity_id)
);

CREATE INDEX IF NOT EXISTS idx_user_recent_records_lookup
  ON user_recent_records (tenant_id, user_id, viewed_at DESC);

-- 4. Strict Row-Level Security & Runtime Role Grants
DO $$
DECLARE
  tbl TEXT;
  search_tables TEXT[] := ARRAY['user_search_history', 'user_recent_records'];
BEGIN
  FOREACH tbl IN ARRAY search_tables LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation_policy ON %I;', tbl);
    EXECUTE format(
      'CREATE POLICY tenant_isolation_policy ON %I FOR ALL USING ((tenant_id = current_setting(''app.current_tenant_id'', true)) OR (current_setting(''app.bypass_rls'', true) = ''on'')) WITH CHECK ((tenant_id = current_setting(''app.current_tenant_id'', true)) OR (current_setting(''app.bypass_rls'', true) = ''on''));',
      tbl
    );
  END LOOP;

  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_user') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE user_search_history, user_recent_records TO app_user;
  END IF;
END $$;

-- 5. B-Tree Prefix & Lowercase Lookup Indexes for Fast Multi-Entity Retrieval
CREATE INDEX IF NOT EXISTS idx_cln_patients_search_mrn_lower
  ON cln_patients (tenant_id, LOWER(mrn) text_pattern_ops);
CREATE INDEX IF NOT EXISTS idx_cln_patients_search_name_lower
  ON cln_patients (tenant_id, LOWER(first_name || ' ' || last_name) text_pattern_ops);
CREATE INDEX IF NOT EXISTS idx_cln_patients_search_phone
  ON cln_patients (tenant_id, phone text_pattern_ops);

CREATE INDEX IF NOT EXISTS idx_cln_appointments_search_num_lower
  ON cln_appointments (tenant_id, LOWER(appointment_number) text_pattern_ops);
CREATE INDEX IF NOT EXISTS idx_cln_invoices_search_num_lower
  ON cln_invoices (tenant_id, LOWER(invoice_number) text_pattern_ops);
CREATE INDEX IF NOT EXISTS idx_cln_prescriptions_search_num_lower
  ON cln_prescriptions (tenant_id, LOWER(prescription_number) text_pattern_ops);
CREATE INDEX IF NOT EXISTS idx_cln_lab_orders_search_num_lower
  ON cln_lab_orders (tenant_id, LOWER(order_number) text_pattern_ops);
CREATE INDEX IF NOT EXISTS idx_cln_pharmacy_items_search_name_lower
  ON cln_pharmacy_items (tenant_id, LOWER(item_name) text_pattern_ops);
CREATE INDEX IF NOT EXISTS idx_users_search_email_lower
  ON users (tenant_id, LOWER(email) text_pattern_ops);

-- 6. Conditional PostgreSQL GIN Trigram Indexes (Activated Automatically When pg_trgm Is Available)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_trgm') THEN
    CREATE INDEX IF NOT EXISTS idx_cln_patients_trgm_name
      ON cln_patients USING gin ((first_name || ' ' || last_name) gin_trgm_ops);
    CREATE INDEX IF NOT EXISTS idx_cln_patients_trgm_mrn
      ON cln_patients USING gin (mrn gin_trgm_ops);
    CREATE INDEX IF NOT EXISTS idx_cln_patients_trgm_phone
      ON cln_patients USING gin (phone gin_trgm_ops);
    CREATE INDEX IF NOT EXISTS idx_cln_appointments_trgm_num
      ON cln_appointments USING gin (appointment_number gin_trgm_ops);
    CREATE INDEX IF NOT EXISTS idx_cln_invoices_trgm_num
      ON cln_invoices USING gin (invoice_number gin_trgm_ops);
    CREATE INDEX IF NOT EXISTS idx_cln_pharmacy_trgm_name
      ON cln_pharmacy_items USING gin (item_name gin_trgm_ops);
    CREATE INDEX IF NOT EXISTS idx_cln_practitioners_trgm_name
      ON cln_practitioners USING gin ((first_name || ' ' || last_name) gin_trgm_ops);
    CREATE INDEX IF NOT EXISTS idx_users_trgm_name
      ON users USING gin ((first_name || ' ' || last_name || ' ' || email) gin_trgm_ops);
  END IF;
END $$;
