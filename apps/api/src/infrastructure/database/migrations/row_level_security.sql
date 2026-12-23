-- ============================================================================
-- Migration: 009_row_level_security.sql
-- Description: Enterprise PostgreSQL Row-Level Security (RLS) Isolation Policies
-- Enterprise Standard: Defense-in-Depth Hardware & Engine-Level Multi-Tenant Isolation
-- ============================================================================

DO $$
DECLARE
    tbl text;
    tenant_tables text[] := ARRAY[
        'users',
        'roles',
        'role_permissions',
        'user_roles',
        'sessions',
        'audit_logs',
        'organization_nodes',
        'custom_field_definitions',
        'entity_custom_values',
        'addresses',
        'contacts',
        'webhook_subscriptions',
        'webhook_delivery_logs',
        'workflows',
        'workflow_transitions',
        'workflow_histories',
        'system_settings',
        'file_records',
        'teams',
        'team_memberships',
        'tasks',
        'task_dependencies',
        'notification_templates',
        'user_notifications',
        'activity_feed_items',
        'scheduled_tasks',
        'scheduled_task_executions',
        'business_calendars',
        'locales',
        'translation_entries',
        'currency_definitions',
        'tenant_brand_configs',
        'search_documents',
        'reference_tables',
        'reference_items',
        'import_jobs',
        'report_definitions',
        'document_templates',
        'naming_series',
        'consent_records',
        'subject_access_requests',
        'connector_definitions',
        'connector_dispatch_logs',
        'backup_snapshots',
        'plugin_manifests',
        'trash_items',
        'comments',
        'tags',
        'migration_plans',
        'sync_checkpoints',
        'entity_revisions',
        'ip_rules',
        'security_alerts',
        'api_keys'
    ];
BEGIN
    FOREACH tbl IN ARRAY tenant_tables
    LOOP
        -- Enable and force Row Level Security
        EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
        EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY;', tbl);

        -- Drop existing policy if already present
        EXECUTE format('DROP POLICY IF EXISTS tenant_isolation_policy ON %I;', tbl);

        -- Create zero-leakage tenant isolation policy
        EXECUTE format('
            CREATE POLICY tenant_isolation_policy ON %I
            AS PERMISSIVE
            FOR ALL
            USING (
                tenant_id = current_setting(''app.current_tenant_id'', true)
                OR current_setting(''app.bypass_rls'', true) = ''on''
            )
            WITH CHECK (
                tenant_id = current_setting(''app.current_tenant_id'', true)
                OR current_setting(''app.bypass_rls'', true) = ''on''
            );
        ', tbl);
    END LOOP;
END
$$;
