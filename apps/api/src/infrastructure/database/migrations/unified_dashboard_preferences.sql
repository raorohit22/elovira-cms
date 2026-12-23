-- ============================================================================
-- Migration: 098_unified_dashboard_preferences.sql
-- Description:
--   - Creates persistent user-specific & role-default personalized dashboard
--     layout/filter storage (`user_dashboard_preferences`) with strict RLS.
--   - Consolidates clinical dashboard landing routes (`role_doctor`, `role_nurse`,
--     `role_receptionist`, `role_pharmacist`) into Unified Dashboard views (`/?view=...`).
-- ============================================================================

CREATE TABLE IF NOT EXISTS user_dashboard_preferences (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  view_id VARCHAR(32) NOT NULL DEFAULT 'overview',
  layout_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  filters_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_user_dashboard_pref UNIQUE (tenant_id, user_id, view_id)
);

CREATE INDEX IF NOT EXISTS idx_user_dashboard_pref_lookup
  ON user_dashboard_preferences (tenant_id, user_id, view_id);

ALTER TABLE user_dashboard_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_dashboard_preferences FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON user_dashboard_preferences;
CREATE POLICY tenant_isolation_policy ON user_dashboard_preferences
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
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE user_dashboard_preferences TO app_user;
  END IF;
END $$;

-- Migrate clinical & operational roles onto Unified Command Center view routes
UPDATE roles SET landing_route = '/?view=clinical', updated_at = NOW() WHERE id = 'role_doctor';
UPDATE roles SET landing_route = '/?view=clinical', updated_at = NOW() WHERE id = 'role_nurse';
UPDATE roles SET landing_route = '/?view=front-desk', updated_at = NOW() WHERE id = 'role_receptionist';
UPDATE roles SET landing_route = '/?view=pharmacy', updated_at = NOW() WHERE id = 'role_pharmacist';
