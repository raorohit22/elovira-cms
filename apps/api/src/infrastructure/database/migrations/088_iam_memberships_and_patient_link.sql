-- ============================================================================
-- Migration 088: IAM Multi-Tenant Memberships & Patient Portal Account Link
-- ============================================================================
-- Purpose:
-- 1. Establishes user_tenant_memberships as the PostgreSQL-authoritative
--    relation between user accounts, accessible tenant partitions, and roles.
-- 2. Adds users.active_tenant_id for server-verified tenant context resolution.
-- 3. Links cln_patients.user_id to users(id) to close Patient Portal IDOR.
-- ============================================================================

-- 1. Active tenant tracking on users table
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS active_tenant_id VARCHAR(64) REFERENCES tenants(id) ON DELETE SET NULL;

UPDATE users
SET active_tenant_id = tenant_id
WHERE active_tenant_id IS NULL;

-- 2. Authoritative User <-> Tenant <-> Role Membership table
CREATE TABLE IF NOT EXISTS user_tenant_memberships (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  role_id VARCHAR(64) NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  is_default BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_utm_user_tenant_role UNIQUE (user_id, tenant_id, role_id)
);

CREATE INDEX IF NOT EXISTS idx_utm_user_active ON user_tenant_memberships(user_id, is_active);
CREATE INDEX IF NOT EXISTS idx_utm_tenant_id ON user_tenant_memberships(tenant_id);

ALTER TABLE user_tenant_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_tenant_memberships FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_policy ON user_tenant_memberships;
CREATE POLICY tenant_isolation_policy ON user_tenant_memberships
  AS PERMISSIVE
  FOR ALL
  USING (
    tenant_id = current_setting('app.current_tenant_id', true)
    OR current_setting('app.bypass_rls', true) = 'on'
  )
  WITH CHECK (
    tenant_id = current_setting('app.current_tenant_id', true)
    OR current_setting('app.bypass_rls', true) = 'on'
  );

-- Backfill memberships idempotently from existing users & user_roles
INSERT INTO user_tenant_memberships (id, user_id, tenant_id, role_id, is_default, is_active)
SELECT
  'utm_' || substr(md5(u.id || ':' || COALESCE(ur.tenant_id, u.tenant_id) || ':' || COALESCE(ur.role_id, 'role_member')), 1, 16),
  u.id,
  COALESCE(ur.tenant_id, u.tenant_id),
  COALESCE(ur.role_id, 'role_member'),
  true,
  u.status = 'active'
FROM users u
LEFT JOIN user_roles ur ON ur.user_id = u.id
ON CONFLICT (user_id, tenant_id, role_id) DO NOTHING;

-- 3. Nullable ownership link between cln_patients and users for self-service portal auth
ALTER TABLE cln_patients
  ADD COLUMN IF NOT EXISTS user_id VARCHAR(64) REFERENCES users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_cln_patients_user_id
  ON cln_patients(tenant_id, user_id)
  WHERE user_id IS NOT NULL;

-- 4. Grant RLS-scoped runtime role access when app_user role exists
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_user') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE user_tenant_memberships TO app_user;
  END IF;
END $$;
