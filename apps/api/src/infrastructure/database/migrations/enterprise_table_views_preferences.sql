-- ============================================================================
-- Migration: 103_enterprise_table_views_preferences.sql
-- Description:
--   - Creates persistent user & organization saved table views / filter presets
--     table (`user_table_views`) with strict multi-tenant Row-Level Security.
--   - Supports zero-bloat lazy per-module view loading separated from `/iam/me`.
-- ============================================================================

CREATE TABLE IF NOT EXISTS user_table_views (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  module_key VARCHAR(120) NOT NULL,
  kind VARCHAR(24) NOT NULL DEFAULT 'table',
  scope VARCHAR(24) NOT NULL DEFAULT 'personal',
  name VARCHAR(120) NOT NULL,
  state_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_user_table_views_kind CHECK (kind IN ('table', 'filter')),
  CONSTRAINT chk_user_table_views_scope CHECK (scope IN ('personal', 'organization')),
  CONSTRAINT uq_user_table_views_entry UNIQUE (tenant_id, user_id, module_key, kind, scope, name)
);

CREATE INDEX IF NOT EXISTS idx_user_table_views_lookup
  ON user_table_views (tenant_id, module_key, user_id, scope);

ALTER TABLE user_table_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_table_views FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON user_table_views;
CREATE POLICY tenant_isolation_policy ON user_table_views
  FOR ALL
  USING (
    (tenant_id = current_setting('app.current_tenant_id', true))
    OR (current_setting('app.bypass_rls', true) = 'on')
  )
  WITH CHECK (
    (tenant_id = current_setting('app.current_tenant_id', true))
    OR (current_setting('app.bypass_rls', true) = 'on')
  );

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_user') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE user_table_views TO app_user;
  END IF;
END $$;
