-- ============================================================================
-- Migration: 097_iam_permission_catalog_and_rls_fixes.sql
-- Description:
--   - Deduplicates and adds missing unique constraints on `field_permissions` & `user_permissions`
--   - Enforces uniform FORCE ROW LEVEL SECURITY + bypass_rls policies on all IAM tables
--   - Drops unused legacy HIS RBAC tables (`067_his_role_based_access.sql`)
--   - Grants `app_user` runtime privileges where configured
-- ============================================================================

-- 1. Safely deduplicate `field_permissions` & `user_permissions` before creating unique indexes
DELETE FROM field_permissions fp
USING field_permissions dup
WHERE fp.ctid < dup.ctid
  AND fp.tenant_id = dup.tenant_id
  AND fp.role_id = dup.role_id
  AND fp.entity_type = dup.entity_type
  AND fp.field_name = dup.field_name;

CREATE UNIQUE INDEX IF NOT EXISTS uq_field_permissions_scope
  ON field_permissions (tenant_id, role_id, entity_type, field_name);

DELETE FROM user_permissions up
USING user_permissions dup
WHERE up.ctid < dup.ctid
  AND up.tenant_id = dup.tenant_id
  AND up.user_id = dup.user_id
  AND up.dimension = dup.dimension;

CREATE UNIQUE INDEX IF NOT EXISTS uq_user_permissions_scope
  ON user_permissions (tenant_id, user_id, dimension);

-- 2. Apply uniform FORCE ROW LEVEL SECURITY + bypass_rls across IAM, field, api_keys & break-glass tables
DO $$
DECLARE
  tbl TEXT;
  iam_tables TEXT[] := ARRAY[
    'iam_role_inheritance',
    'iam_user_role_assignments',
    'iam_user_permission_overrides',
    'iam_permission_delegations',
    'iam_resource_relationships',
    'iam_abac_policies',
    'cln_break_glass_sessions',
    'iam_authorization_audit_logs',
    'field_permissions',
    'user_permissions',
    'api_keys',
    'tenant_localization_settings'
  ];
BEGIN
  FOREACH tbl IN ARRAY iam_tables LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation_policy ON %I;', tbl);
    EXECUTE format(
      'CREATE POLICY tenant_isolation_policy ON %I FOR ALL USING ((tenant_id = current_setting(''app.current_tenant_id'', true)) OR (current_setting(''app.bypass_rls'', true) = ''on'')) WITH CHECK ((tenant_id = current_setting(''app.current_tenant_id'', true)) OR (current_setting(''app.bypass_rls'', true) = ''on''));',
      tbl
    );
  END LOOP;
END $$;

-- 3. Remove unused legacy HIS RBAC tables (`067_his_role_based_access.sql` — Elovira is CMS-only)
DROP TABLE IF EXISTS his_break_glass_events CASCADE;
DROP TABLE IF EXISTS his_user_role_assignments CASCADE;
DROP TABLE IF EXISTS his_role_definitions CASCADE;

-- 4. Grant runtime app_user privileges when restricted DB role exists
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_user') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
      iam_permissions,
      iam_role_inheritance,
      iam_user_role_assignments,
      iam_user_permission_overrides,
      iam_permission_delegations,
      iam_resource_relationships,
      iam_abac_policies,
      cln_break_glass_sessions,
      iam_authorization_audit_logs
    TO app_user;
  END IF;
END $$;
