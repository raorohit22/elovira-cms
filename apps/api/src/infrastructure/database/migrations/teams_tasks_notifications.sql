-- ============================================================================
-- Migration: 004_teams_tasks_notifications.sql
-- Description: Teams, Memberships, Tasks, Approvals, Notifications & Activity Feeds
-- Enterprise Standard: MNC Team Governance & Asynchronous Collaboration
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Teams & Team Memberships (Module 2)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS teams (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    metadata JSONB DEFAULT '{}'::jsonb,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_teams_tenant_name UNIQUE (tenant_id, name)
);

CREATE INDEX IF NOT EXISTS idx_teams_tenant_id ON teams(tenant_id);

CREATE TABLE IF NOT EXISTS team_memberships (
    team_id VARCHAR(64) NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(32) NOT NULL DEFAULT 'member', -- lead, member, observer
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (team_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_team_memberships_lookup ON team_memberships(tenant_id, user_id);

-- ----------------------------------------------------------------------------
-- 2. Tasks & Approvals Management (Module 9)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tasks (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(32) NOT NULL DEFAULT 'pending', -- pending, in_progress, completed, blocked, cancelled
    priority VARCHAR(32) NOT NULL DEFAULT 'normal', -- low, normal, high, urgent
    assignee_id VARCHAR(64) REFERENCES users(id) ON DELETE SET NULL,
    due_date TIMESTAMPTZ,
    entity_type VARCHAR(128),
    entity_id VARCHAR(64),
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_tasks_tenant_assignee ON tasks(tenant_id, assignee_id, status);
CREATE INDEX IF NOT EXISTS idx_tasks_entity ON tasks(tenant_id, entity_type, entity_id);

CREATE TABLE IF NOT EXISTS task_dependencies (
    task_id VARCHAR(64) NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    depends_on_task_id VARCHAR(64) NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (task_id, depends_on_task_id)
);

-- ----------------------------------------------------------------------------
-- 3. Notifications & Communication Engine (Module 12)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notification_templates (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    channel VARCHAR(32) NOT NULL, -- in_app, email, sms, push, webhook
    subject_template TEXT,
    body_template TEXT NOT NULL,
    variables TEXT[] DEFAULT '{}',
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_notification_templates UNIQUE (tenant_id, name, channel)
);

CREATE TABLE IF NOT EXISTS user_notifications (
    id VARCHAR(64) PRIMARY KEY,
    recipient_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    channel VARCHAR(32) NOT NULL DEFAULT 'in_app',
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT false,
    read_at TIMESTAMPTZ,
    data JSONB DEFAULT '{}'::jsonb,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON user_notifications(tenant_id, recipient_id, is_read, created_at DESC);

-- ----------------------------------------------------------------------------
-- 4. Collaboration & Activity Feeds (Module 36)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS activity_feed_items (
    id VARCHAR(64) PRIMARY KEY,
    actor_id VARCHAR(64) NOT NULL,
    verb VARCHAR(64) NOT NULL, -- created, updated, approved, commented, resolved
    target_type VARCHAR(128) NOT NULL,
    target_id VARCHAR(64) NOT NULL,
    summary TEXT NOT NULL,
    payload JSONB DEFAULT '{}'::jsonb,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_activity_feed_tenant ON activity_feed_items(tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_feed_target ON activity_feed_items(tenant_id, target_type, target_id);
