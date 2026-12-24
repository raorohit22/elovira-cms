-- ============================================================================
-- Migration: enterprise_notification_center.sql
-- Description:
--   Non-breaking enterprise schema upgrade for Elovira Notification Center:
--   1. Extends `user_notifications` with category, priority, lifecycle status,
--      actor, source module, branch/department scope, entity refs, action
--      metadata, idempotency key, archive/dismiss timestamps, and composite indexes.
--   2. Adds `notification_preferences` (user category toggles + Quiet Hours / DND).
--   3. Adds `notification_rules` (tenant-configurable event routing, priority,
--      cooldowns, and retention policies).
--   4. Extends `notification_delivery_logs` with retry/notification linkage and
--      enforces uniform FORCE ROW LEVEL SECURITY + app.bypass_rls + app_user grants.
-- ============================================================================

-- 1. Extend `user_notifications` non-destructively
ALTER TABLE user_notifications
  ADD COLUMN IF NOT EXISTS actor_id VARCHAR(64),
  ADD COLUMN IF NOT EXISTS category VARCHAR(48) NOT NULL DEFAULT 'system',
  ADD COLUMN IF NOT EXISTS notification_type VARCHAR(96) NOT NULL DEFAULT 'system.notice',
  ADD COLUMN IF NOT EXISTS priority VARCHAR(16) NOT NULL DEFAULT 'normal',
  ADD COLUMN IF NOT EXISTS status VARCHAR(24) NOT NULL DEFAULT 'unread',
  ADD COLUMN IF NOT EXISTS source_module VARCHAR(64) NOT NULL DEFAULT 'platform',
  ADD COLUMN IF NOT EXISTS branch_id VARCHAR(64),
  ADD COLUMN IF NOT EXISTS department_id VARCHAR(64),
  ADD COLUMN IF NOT EXISTS entity_type VARCHAR(64),
  ADD COLUMN IF NOT EXISTS entity_id VARCHAR(64),
  ADD COLUMN IF NOT EXISTS entity_reference VARCHAR(128),
  ADD COLUMN IF NOT EXISTS action_metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS idempotency_key VARCHAR(160),
  ADD COLUMN IF NOT EXISTS archived_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS dismissed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Backfill lifecycle status cleanly for existing rows
UPDATE user_notifications
SET status = CASE WHEN is_read THEN 'read' ELSE 'unread' END,
    updated_at = COALESCE(read_at, created_at, CURRENT_TIMESTAMP)
WHERE status = 'unread' AND is_read = true;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_user_notifications_priority'
  ) THEN
    ALTER TABLE user_notifications
      ADD CONSTRAINT chk_user_notifications_priority
      CHECK (priority IN ('critical', 'high', 'normal', 'low'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_user_notifications_status'
  ) THEN
    ALTER TABLE user_notifications
      ADD CONSTRAINT chk_user_notifications_status
      CHECK (status IN ('unread', 'read', 'archived', 'dismissed'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_user_notifications_inbox
  ON user_notifications (tenant_id, recipient_id, status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_user_notifications_cat_prio
  ON user_notifications (tenant_id, recipient_id, category, priority, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_user_notifications_entity
  ON user_notifications (tenant_id, entity_type, entity_id)
  WHERE entity_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_user_notifications_idempotency
  ON user_notifications (tenant_id, recipient_id, idempotency_key)
  WHERE idempotency_key IS NOT NULL;

-- 2. User Notification Preferences & Do-Not-Disturb Settings
CREATE TABLE IF NOT EXISTS notification_preferences (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category VARCHAR(48) NOT NULL DEFAULT '*',
  notification_type VARCHAR(96) NOT NULL DEFAULT '*',
  in_app_enabled BOOLEAN NOT NULL DEFAULT true,
  email_enabled BOOLEAN NOT NULL DEFAULT false,
  sms_enabled BOOLEAN NOT NULL DEFAULT false,
  whatsapp_enabled BOOLEAN NOT NULL DEFAULT false,
  frequency VARCHAR(24) NOT NULL DEFAULT 'immediate'
    CHECK (frequency IN ('immediate', 'digest_daily', 'digest_weekly')),
  quiet_hours_enabled BOOLEAN NOT NULL DEFAULT false,
  quiet_hours_start VARCHAR(8) NOT NULL DEFAULT '22:00',
  quiet_hours_end VARCHAR(8) NOT NULL DEFAULT '07:00',
  timezone VARCHAR(64) NOT NULL DEFAULT 'UTC',
  bypass_dnd_critical BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_notification_preferences_scope UNIQUE (tenant_id, user_id, category, notification_type)
);

CREATE INDEX IF NOT EXISTS idx_notification_preferences_user
  ON notification_preferences (tenant_id, user_id);

-- 3. Tenant Admin Notification Event Rules
CREATE TABLE IF NOT EXISTS notification_rules (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  event_key VARCHAR(96) NOT NULL,
  category VARCHAR(48) NOT NULL,
  title VARCHAR(160) NOT NULL,
  description TEXT,
  default_priority VARCHAR(16) NOT NULL DEFAULT 'normal'
    CHECK (default_priority IN ('critical', 'high', 'normal', 'low')),
  target_strategy VARCHAR(48) NOT NULL DEFAULT 'role_based',
  target_roles TEXT[] NOT NULL DEFAULT '{}'::text[],
  channels TEXT[] NOT NULL DEFAULT ARRAY['in_app']::text[],
  is_enabled BOOLEAN NOT NULL DEFAULT true,
  cooldown_seconds INT NOT NULL DEFAULT 0 CHECK (cooldown_seconds >= 0),
  retention_days INT NOT NULL DEFAULT 90 CHECK (retention_days >= 1),
  bypass_dnd BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_notification_rules_event UNIQUE (tenant_id, event_key)
);

CREATE INDEX IF NOT EXISTS idx_notification_rules_tenant_cat
  ON notification_rules (tenant_id, category, is_enabled);

-- 4. Extend `notification_delivery_logs` for retries and notification tracking
ALTER TABLE notification_delivery_logs
  ADD COLUMN IF NOT EXISTS notification_id VARCHAR(64),
  ADD COLUMN IF NOT EXISTS recipient_user_id VARCHAR(64),
  ADD COLUMN IF NOT EXISTS branch_id VARCHAR(64),
  ADD COLUMN IF NOT EXISTS attempts INT NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS next_retry_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS failed_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_notif_delivery_logs_status
  ON notification_delivery_logs (tenant_id, status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notif_delivery_logs_notification
  ON notification_delivery_logs (tenant_id, notification_id)
  WHERE notification_id IS NOT NULL;

-- 5. Uniform RLS (with app.bypass_rls for background workers/seeders) & app_user grants
DO $$
DECLARE
  tbl text;
  notif_tables text[] := ARRAY[
    'user_notifications',
    'notification_templates',
    'notification_preferences',
    'notification_rules',
    'notification_delivery_logs'
  ];
BEGIN
  FOREACH tbl IN ARRAY notif_tables LOOP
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
