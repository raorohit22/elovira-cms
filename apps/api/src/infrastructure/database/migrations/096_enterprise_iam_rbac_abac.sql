-- ============================================================================
-- Migration: 096_enterprise_iam_rbac_abac.sql
-- Description: Enterprise CMS Dynamic RBAC, Role Inheritance DAG, Direct
--              Allow/Deny Overrides, Scoped Role Assignments (Branch & Dept),
--              Permission Delegations, ReBAC Relationships, ABAC Policies,
--              CMS Break-Glass Emergency Access & Authorization Audit Logs.
-- ============================================================================

-- 1. Extend `roles` for dynamic organization roles, templates, lifecycle & landing routing
ALTER TABLE roles
  ADD COLUMN IF NOT EXISTS code VARCHAR(128),
  ADD COLUMN IF NOT EXISTS is_template BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS landing_route VARCHAR(255) NOT NULL DEFAULT '/',
  ADD COLUMN IF NOT EXISTS priority INT NOT NULL DEFAULT 100,
  ADD COLUMN IF NOT EXISTS cloned_from_role_id VARCHAR(64),
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

UPDATE roles
SET code = COALESCE(code, LOWER(REGEXP_REPLACE(name, '[^a-zA-Z0-9]+', '_', 'g')))
WHERE code IS NULL;

UPDATE roles SET landing_route = '/', priority = 10 WHERE id = 'role_superadmin';
UPDATE roles SET landing_route = '/', priority = 20 WHERE id = 'role_org_admin';
UPDATE roles SET landing_route = '/doctor-dashboard', priority = 30 WHERE id = 'role_doctor';
UPDATE roles SET landing_route = '/nurse-dashboard', priority = 40 WHERE id = 'role_nurse';
UPDATE roles SET landing_route = '/receptionist-dashboard', priority = 50 WHERE id = 'role_receptionist';
UPDATE roles SET landing_route = '/pharmacist-dashboard', priority = 60 WHERE id = 'role_pharmacist';
UPDATE roles SET landing_route = '/clinical/lab-tests', priority = 70 WHERE id = 'role_lab_tech';
UPDATE roles SET landing_route = '/patient-dashboard', priority = 80 WHERE id = 'role_patient';
UPDATE roles SET landing_route = '/', priority = 90 WHERE id = 'role_member';

ALTER TABLE roles DROP CONSTRAINT IF EXISTS uq_roles_tenant_name;
CREATE UNIQUE INDEX IF NOT EXISTS uq_roles_tenant_name_active
  ON roles (tenant_id, LOWER(name))
  WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_roles_active_tenant ON roles(tenant_id, is_active) WHERE deleted_at IS NULL;

-- 2. Extend `role_permissions` with configurable Data Scope & condition metadata
ALTER TABLE role_permissions
  ADD COLUMN IF NOT EXISTS data_scope VARCHAR(32) NOT NULL DEFAULT 'TENANT',
  ADD COLUMN IF NOT EXISTS conditions JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS granted_by VARCHAR(64);

-- 3. Central Database-Driven Permission Taxonomy Registry (`domain.resource.action`)
CREATE TABLE IF NOT EXISTS iam_permissions (
  key VARCHAR(128) PRIMARY KEY,
  domain VARCHAR(64) NOT NULL,
  module VARCHAR(64) NOT NULL,
  resource VARCHAR(64) NOT NULL,
  action VARCHAR(64) NOT NULL,
  legacy_key VARCHAR(128),
  sensitivity VARCHAR(32) NOT NULL DEFAULT 'STANDARD',
  supports_scope BOOLEAN NOT NULL DEFAULT true,
  description TEXT NOT NULL DEFAULT '',
  is_deprecated BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_iam_permissions_domain ON iam_permissions(domain, module);
CREATE INDEX IF NOT EXISTS idx_iam_permissions_legacy ON iam_permissions(legacy_key) WHERE legacy_key IS NOT NULL;

-- 4. Controlled Role Inheritance DAG (supports full or selective permission inheritance)
CREATE TABLE IF NOT EXISTS iam_role_inheritance (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  role_id VARCHAR(64) NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  parent_role_id VARCHAR(64) NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  inherit_mode VARCHAR(16) NOT NULL DEFAULT 'ALL' CHECK (inherit_mode IN ('ALL', 'SELECTED')),
  included_permissions TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  excluded_permissions TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  created_by VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_iam_role_inherit UNIQUE (tenant_id, role_id, parent_role_id),
  CONSTRAINT chk_iam_role_no_self_inherit CHECK (role_id <> parent_role_id)
);

CREATE INDEX IF NOT EXISTS idx_iam_role_inherit_child ON iam_role_inheritance(tenant_id, role_id);
CREATE INDEX IF NOT EXISTS idx_iam_role_inherit_parent ON iam_role_inheritance(tenant_id, parent_role_id);

-- 5. Context-Scoped User Role Assignments (Multi-Role x Branch x Department x Valid Window)
CREATE TABLE IF NOT EXISTS iam_user_role_assignments (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id VARCHAR(64) NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  branch_id VARCHAR(64) REFERENCES cln_branches(id) ON DELETE CASCADE,
  department_id VARCHAR(64) REFERENCES hr_departments(id) ON DELETE CASCADE,
  valid_from TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  valid_until TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT true,
  assigned_by VARCHAR(64),
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_iam_user_role_scope
  ON iam_user_role_assignments (
    tenant_id,
    user_id,
    role_id,
    COALESCE(branch_id, ''),
    COALESCE(department_id, '')
  );
CREATE INDEX IF NOT EXISTS idx_iam_ura_user_active
  ON iam_user_role_assignments (user_id, tenant_id, is_active, valid_from, valid_until);

-- Backfill existing active role memberships idempotently
INSERT INTO iam_user_role_assignments (id, tenant_id, user_id, role_id, is_active, assigned_by, reason)
SELECT
  'ura_' || substr(md5(m.user_id || ':' || m.tenant_id || ':' || m.role_id), 1, 16),
  m.tenant_id,
  m.user_id,
  m.role_id,
  m.is_active,
  'system_migration',
  'Backfilled from user_tenant_memberships'
FROM user_tenant_memberships m
WHERE EXISTS (SELECT 1 FROM roles r WHERE r.id = m.role_id)
ON CONFLICT DO NOTHING;

-- 6. Explicit User Permission Overrides (ALLOW / DENY — DENY always overrides ALLOW)
CREATE TABLE IF NOT EXISTS iam_user_permission_overrides (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  permission VARCHAR(128) NOT NULL,
  effect VARCHAR(8) NOT NULL CHECK (effect IN ('ALLOW', 'DENY')),
  data_scope VARCHAR(32) NOT NULL DEFAULT 'TENANT',
  branch_id VARCHAR(64) REFERENCES cln_branches(id) ON DELETE CASCADE,
  department_id VARCHAR(64) REFERENCES hr_departments(id) ON DELETE CASCADE,
  valid_from TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  valid_until TIMESTAMPTZ,
  reason TEXT NOT NULL DEFAULT 'Administrative override',
  granted_by VARCHAR(64),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_iam_user_overrides_lookup
  ON iam_user_permission_overrides (tenant_id, user_id, is_active, valid_from, valid_until);

-- 7. Time-Bounded & Revocable Permission Delegations
CREATE TABLE IF NOT EXISTS iam_permission_delegations (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  delegator_user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  delegatee_user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  permissions TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  branch_id VARCHAR(64) REFERENCES cln_branches(id) ON DELETE CASCADE,
  department_id VARCHAR(64) REFERENCES hr_departments(id) ON DELETE CASCADE,
  resource_type VARCHAR(64),
  resource_id VARCHAR(64),
  valid_from TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  valid_until TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  revoked_by VARCHAR(64),
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_iam_no_self_delegation CHECK (delegator_user_id <> delegatee_user_id)
);

CREATE INDEX IF NOT EXISTS idx_iam_delegations_delegatee
  ON iam_permission_delegations (tenant_id, delegatee_user_id, valid_until)
  WHERE revoked_at IS NULL;

-- 8. Relationship-Based Access Control (ReBAC) Clinical & Organizational Tuples
CREATE TABLE IF NOT EXISTS iam_resource_relationships (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  subject_type VARCHAR(32) NOT NULL CHECK (subject_type IN ('USER', 'PRACTITIONER', 'DEPARTMENT')),
  subject_id VARCHAR(64) NOT NULL,
  relation VARCHAR(64) NOT NULL,
  resource_type VARCHAR(64) NOT NULL,
  resource_id VARCHAR(64) NOT NULL,
  valid_from TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  valid_until TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_iam_rebac_tuple
  ON iam_resource_relationships (tenant_id, subject_type, subject_id, relation, resource_type, resource_id);
CREATE INDEX IF NOT EXISTS idx_iam_rebac_resource
  ON iam_resource_relationships (tenant_id, resource_type, resource_id, is_active);

-- 9. Contextual ABAC Policy Rules
CREATE TABLE IF NOT EXISTS iam_abac_policies (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(128) NOT NULL,
  description TEXT,
  effect VARCHAR(8) NOT NULL CHECK (effect IN ('ALLOW', 'DENY')),
  permissions TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  condition_expr JSONB NOT NULL DEFAULT '{}'::jsonb,
  priority INT NOT NULL DEFAULT 100,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_iam_abac_tenant_active ON iam_abac_policies(tenant_id, is_active, priority);

-- 10. CMS Healthcare Break-Glass Emergency Access Sessions
CREATE TABLE IF NOT EXISTS cln_break_glass_sessions (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE CASCADE,
  branch_id VARCHAR(64) REFERENCES cln_branches(id) ON DELETE SET NULL,
  emergency_category VARCHAR(64) NOT NULL,
  reason TEXT NOT NULL,
  activated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  revoked_by VARCHAR(64),
  status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'EXPIRED', 'REVOKED')),
  review_status VARCHAR(32) NOT NULL DEFAULT 'PENDING_REVIEW' CHECK (review_status IN ('PENDING_REVIEW', 'APPROVED', 'FLAGGED')),
  reviewed_by VARCHAR(64),
  review_notes TEXT,
  reviewed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_cln_break_glass_active
  ON cln_break_glass_sessions (tenant_id, user_id, patient_id, expires_at)
  WHERE status = 'ACTIVE' AND revoked_at IS NULL;

-- 11. IAM & Authorization Decision Audit Logs
CREATE TABLE IF NOT EXISTS iam_authorization_audit_logs (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  actor_user_id VARCHAR(64),
  event_type VARCHAR(64) NOT NULL,
  target_type VARCHAR(64),
  target_id VARCHAR(64),
  permission VARCHAR(128),
  decision VARCHAR(16),
  reason TEXT,
  branch_id VARCHAR(64),
  context_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_iam_authz_audit_tenant_created
  ON iam_authorization_audit_logs (tenant_id, created_at DESC);
