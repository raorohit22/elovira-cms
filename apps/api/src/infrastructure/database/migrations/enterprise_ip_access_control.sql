-- ============================================================================
-- Migration: 100_enterprise_ip_access_control.sql
-- Description:
--   - Extends `users`, `ip_rules`, `user_devices`, and `sessions` with native
--     PostgreSQL INET/CIDR types, suspension metadata, trusted networks, and
--     honest browser/device telemetry.
--   - Creates `user_login_events`, `security_global_settings`,
--     `security_access_policies`, `security_detection_rules`,
--     `security_events`, and `user_account_restrictions` with strict tenant
--     Row-Level Security (`app.current_tenant_id` OR `app.bypass_rls = 'on'`)
--     and `app_user` runtime grants.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Extend Users with Security Profile, Suspension & Login Forensics
-- ----------------------------------------------------------------------------
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS username VARCHAR(128),
  ADD COLUMN IF NOT EXISTS designation VARCHAR(128),
  ADD COLUMN IF NOT EXISTS department_id VARCHAR(64),
  ADD COLUMN IF NOT EXISTS branch_id VARCHAR(64),
  ADD COLUMN IF NOT EXISTS status_reason TEXT,
  ADD COLUMN IF NOT EXISTS suspended_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS suspended_by VARCHAR(64),
  ADD COLUMN IF NOT EXISTS suspension_expires_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS password_changed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS last_login_ip INET;

CREATE INDEX IF NOT EXISTS idx_users_tenant_status
  ON users (tenant_id, status);

-- ----------------------------------------------------------------------------
-- 2. Extend IP Rules with Native CIDR, Scope, Lifecycle & Unblock Audit
-- ----------------------------------------------------------------------------
ALTER TABLE ip_rules
  ADD COLUMN IF NOT EXISTS cidr CIDR,
  ADD COLUMN IF NOT EXISTS ip_version SMALLINT NOT NULL DEFAULT 4,
  ADD COLUMN IF NOT EXISTS rule_mode VARCHAR(24) NOT NULL DEFAULT 'single_ip',
  ADD COLUMN IF NOT EXISTS scope VARCHAR(32) NOT NULL DEFAULT 'tenant',
  ADD COLUMN IF NOT EXISTS target_user_id VARCHAR(64) REFERENCES users(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS target_branch_id VARCHAR(64),
  ADD COLUMN IF NOT EXISTS network_name VARCHAR(128),
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS status VARCHAR(24) NOT NULL DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS starts_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS unblocked_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS unblocked_by VARCHAR(64),
  ADD COLUMN IF NOT EXISTS unblock_reason TEXT,
  ADD COLUMN IF NOT EXISTS hit_count INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_hit_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS created_by VARCHAR(64),
  ADD COLUMN IF NOT EXISTS approved_by VARCHAR(64),
  ADD COLUMN IF NOT EXISTS review_at TIMESTAMPTZ;

-- Safely backfill existing string IP rules into native PostgreSQL CIDR values
DO $$
DECLARE
  rec RECORD;
BEGIN
  FOR rec IN SELECT id, ip_address FROM ip_rules WHERE cidr IS NULL AND ip_address IS NOT NULL LOOP
    BEGIN
      UPDATE ip_rules
      SET cidr = rec.ip_address::cidr,
          ip_version = CASE WHEN family(rec.ip_address::cidr) = 6 THEN 6 ELSE 4 END,
          rule_mode = CASE WHEN strpos(rec.ip_address, '/') > 0 THEN 'cidr_range' ELSE 'single_ip' END
      WHERE id = rec.id;
    EXCEPTION WHEN others THEN
      NULL;
    END;
  END LOOP;
END $$;

CREATE INDEX IF NOT EXISTS idx_ip_rules_cidr_gist
  ON ip_rules USING GIST (cidr inet_ops);

CREATE INDEX IF NOT EXISTS idx_ip_rules_active_lookup
  ON ip_rules (tenant_id, action, status, expires_at);

CREATE INDEX IF NOT EXISTS idx_ip_rules_scope_targets
  ON ip_rules (tenant_id, scope, target_user_id, target_branch_id);

-- ----------------------------------------------------------------------------
-- 3. Enhance Registered / Seen Devices & Fix RLS Bypass Policy
-- ----------------------------------------------------------------------------
ALTER TABLE user_devices
  ADD COLUMN IF NOT EXISTS device_type VARCHAR(32) NOT NULL DEFAULT 'desktop',
  ADD COLUMN IF NOT EXISTS os_name VARCHAR(64),
  ADD COLUMN IF NOT EXISTS os_version VARCHAR(64),
  ADD COLUMN IF NOT EXISTS browser_name VARCHAR(64),
  ADD COLUMN IF NOT EXISTS browser_version VARCHAR(64),
  ADD COLUMN IF NOT EXISTS is_registered_token BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS trusted_by VARCHAR(64),
  ADD COLUMN IF NOT EXISTS trusted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS revoked_at TIMESTAMPTZ;

DROP POLICY IF EXISTS tenant_isolation_policy ON user_devices;
CREATE POLICY tenant_isolation_policy ON user_devices
  FOR ALL
  USING (
    (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''))
    OR (current_setting('app.bypass_rls', true) = 'on')
  )
  WITH CHECK (
    (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''))
    OR (current_setting('app.bypass_rls', true) = 'on')
  );

-- ----------------------------------------------------------------------------
-- 4. Extend Sessions with Device & Revocation Telemetry
-- ----------------------------------------------------------------------------
ALTER TABLE sessions
  ADD COLUMN IF NOT EXISTS device_id VARCHAR(64),
  ADD COLUMN IF NOT EXISTS country_code VARCHAR(8),
  ADD COLUMN IF NOT EXISTS country_name VARCHAR(64),
  ADD COLUMN IF NOT EXISTS city VARCHAR(128),
  ADD COLUMN IF NOT EXISTS last_ip VARCHAR(64),
  ADD COLUMN IF NOT EXISTS revoked_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS revoked_by VARCHAR(64),
  ADD COLUMN IF NOT EXISTS revoke_reason TEXT;

-- ----------------------------------------------------------------------------
-- 5. User Login & IP Activity Forensics Ledger
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_login_events (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id VARCHAR(64) REFERENCES users(id) ON DELETE SET NULL,
  session_id VARCHAR(64),
  device_id VARCHAR(64),
  ip_address INET NOT NULL,
  ip_version SMALLINT NOT NULL DEFAULT 4,
  event_type VARCHAR(48) NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'success',
  failure_reason TEXT,
  branch_id VARCHAR(64),
  user_agent TEXT,
  device_type VARCHAR(32),
  os_name VARCHAR(64),
  browser_name VARCHAR(64),
  browser_version VARCHAR(64),
  country_code VARCHAR(8),
  country_name VARCHAR(64),
  region VARCHAR(128),
  city VARCHAR(128),
  isp VARCHAR(128),
  asn VARCHAR(64),
  reverse_dns VARCHAR(255),
  connection_type VARCHAR(64),
  is_suspicious BOOLEAN NOT NULL DEFAULT false,
  risk_score SMALLINT NOT NULL DEFAULT 0,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_login_events_tenant_created
  ON user_login_events (tenant_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_login_events_user_created
  ON user_login_events (tenant_id, user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_login_events_ip_created
  ON user_login_events (tenant_id, ip_address, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_login_events_type
  ON user_login_events (tenant_id, event_type, status);

-- ----------------------------------------------------------------------------
-- 6. Organization Security Global Policy Settings
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS security_global_settings (
  tenant_id VARCHAR(64) PRIMARY KEY REFERENCES tenants(id) ON DELETE CASCADE,
  enforce_allowlist BOOLEAN NOT NULL DEFAULT false,
  block_unknown_devices BOOLEAN NOT NULL DEFAULT false,
  require_mfa_on_untrusted_device BOOLEAN NOT NULL DEFAULT false,
  prevent_admin_lockout BOOLEAN NOT NULL DEFAULT true,
  audit_retention_days INT NOT NULL DEFAULT 365,
  updated_by VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- 7. Conditional Access & Network Security Policies
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS security_access_policies (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(128) NOT NULL,
  description TEXT,
  effect VARCHAR(24) NOT NULL DEFAULT 'allow',
  priority INT NOT NULL DEFAULT 100,
  is_enabled BOOLEAN NOT NULL DEFAULT true,
  roles JSONB NOT NULL DEFAULT '[]'::jsonb,
  department_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  branch_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  user_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  trusted_network_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  ip_cidrs JSONB NOT NULL DEFAULT '[]'::jsonb,
  require_trusted_device BOOLEAN NOT NULL DEFAULT false,
  allowed_days JSONB NOT NULL DEFAULT '[]'::jsonb,
  allowed_start_time VARCHAR(8),
  allowed_end_time VARCHAR(8),
  timezone VARCHAR(64) DEFAULT 'UTC',
  created_by VARCHAR(64),
  approved_by VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_sec_policies_tenant_priority
  ON security_access_policies (tenant_id, is_enabled, priority ASC);

-- ----------------------------------------------------------------------------
-- 8. Configurable Detection Rules & Suspicious Activity Events
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS security_detection_rules (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  rule_key VARCHAR(64) NOT NULL,
  name VARCHAR(128) NOT NULL,
  description TEXT NOT NULL,
  threshold INT NOT NULL DEFAULT 5,
  window_minutes INT NOT NULL DEFAULT 15,
  severity VARCHAR(24) NOT NULL DEFAULT 'medium',
  is_enabled BOOLEAN NOT NULL DEFAULT true,
  auto_block_enabled BOOLEAN NOT NULL DEFAULT false,
  block_duration_minutes INT NOT NULL DEFAULT 60,
  updated_by VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_sec_detection_rule UNIQUE (tenant_id, rule_key)
);

CREATE TABLE IF NOT EXISTS security_events (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  rule_key VARCHAR(64),
  classification VARCHAR(64) NOT NULL,
  severity VARCHAR(24) NOT NULL DEFAULT 'medium',
  user_id VARCHAR(64) REFERENCES users(id) ON DELETE SET NULL,
  source_ip INET,
  device_id VARCHAR(64),
  branch_id VARCHAR(64),
  reason TEXT NOT NULL,
  recommended_action TEXT,
  investigation_status VARCHAR(24) NOT NULL DEFAULT 'open',
  investigated_by VARCHAR(64),
  investigated_at TIMESTAMPTZ,
  investigation_notes TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_sec_events_tenant_status
  ON security_events (tenant_id, investigation_status, severity, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_sec_events_user_ip
  ON security_events (tenant_id, user_id, source_ip);

-- ----------------------------------------------------------------------------
-- 9. User Account Restriction & Recovery Ledger
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_account_restrictions (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action VARCHAR(48) NOT NULL,
  reason TEXT NOT NULL,
  expires_at TIMESTAMPTZ,
  actor_id VARCHAR(64) NOT NULL,
  actor_ip VARCHAR(64),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_user_restrictions_user
  ON user_account_restrictions (tenant_id, user_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 10. Row-Level Security Policies & app_user Runtime Privileges
-- ----------------------------------------------------------------------------
DO $$
DECLARE
  tbl text;
  sec_tables text[] := ARRAY[
    'user_login_events',
    'security_global_settings',
    'security_access_policies',
    'security_detection_rules',
    'security_events',
    'user_account_restrictions'
  ];
BEGIN
  FOREACH tbl IN ARRAY sec_tables LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation_policy ON %I;', tbl);
    EXECUTE format(
      'CREATE POLICY tenant_isolation_policy ON %I
       FOR ALL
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
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_user') THEN
      EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE %I TO app_user;', tbl);
    END IF;
  END LOOP;
END $$;
