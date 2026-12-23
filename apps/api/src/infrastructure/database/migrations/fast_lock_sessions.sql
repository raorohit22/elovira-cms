-- ============================================================================
-- Migration: 099_fast_lock_sessions.sql
-- Description:
--   - Creates `user_fast_lock_credentials` (Argon2id hashed 6-digit PINs,
--     history, user auto-lock preferences, rate-limit counters).
--   - Creates `fast_lock_policies` (organization-wide Fast Lock policy defaults
--     and administrator ceilings) with strict tenant RLS.
--   - Extends `sessions` with authoritative session lock state (`is_locked`,
--     `locked_at`, `lock_reason`, `last_activity_at`).
-- ============================================================================

CREATE TABLE IF NOT EXISTS user_fast_lock_credentials (
  user_id VARCHAR(64) PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  pin_hash TEXT,
  previous_pin_hashes JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_enabled BOOLEAN NOT NULL DEFAULT false,
  inactivity_timeout_minutes INT,
  lock_on_tab_hidden BOOLEAN NOT NULL DEFAULT false,
  failed_attempts INT NOT NULL DEFAULT 0,
  cooldown_until TIMESTAMPTZ,
  locked_until TIMESTAMPTZ,
  pin_updated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_user_fast_lock_tenant
  ON user_fast_lock_credentials (tenant_id, user_id);

CREATE TABLE IF NOT EXISTS fast_lock_policies (
  tenant_id VARCHAR(64) PRIMARY KEY REFERENCES tenants(id) ON DELETE CASCADE,
  enforce_fast_lock BOOLEAN NOT NULL DEFAULT false,
  default_inactivity_minutes INT NOT NULL DEFAULT 5,
  max_inactivity_minutes INT NOT NULL DEFAULT 30,
  allow_user_override BOOLEAN NOT NULL DEFAULT true,
  allow_disable_auto_lock BOOLEAN NOT NULL DEFAULT true,
  require_lock_on_tab_hidden BOOLEAN NOT NULL DEFAULT false,
  max_pin_attempts INT NOT NULL DEFAULT 5,
  pin_lockout_minutes INT NOT NULL DEFAULT 15,
  updated_by VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE sessions
  ADD COLUMN IF NOT EXISTS is_locked BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS locked_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS lock_reason VARCHAR(64),
  ADD COLUMN IF NOT EXISTS last_activity_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE INDEX IF NOT EXISTS idx_sessions_user_active_lock
  ON sessions (user_id, is_revoked, is_locked);

ALTER TABLE user_fast_lock_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_fast_lock_credentials FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON user_fast_lock_credentials;
CREATE POLICY tenant_isolation_policy ON user_fast_lock_credentials
  FOR ALL
  USING (
    (tenant_id = current_setting('app.current_tenant_id', true))
    OR (current_setting('app.bypass_rls', true) = 'on')
  )
  WITH CHECK (
    (tenant_id = current_setting('app.current_tenant_id', true))
    OR (current_setting('app.bypass_rls', true) = 'on')
  );

ALTER TABLE fast_lock_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE fast_lock_policies FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON fast_lock_policies;
CREATE POLICY tenant_isolation_policy ON fast_lock_policies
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
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE user_fast_lock_credentials TO app_user;
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE fast_lock_policies TO app_user;
  END IF;
END $$;
