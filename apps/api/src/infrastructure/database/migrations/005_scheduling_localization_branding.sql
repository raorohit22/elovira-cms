-- ============================================================================
-- Migration: 005_scheduling_localization_branding.sql
-- Description: Task Scheduling, Business Calendars, i18n Localization & White-Label Branding
-- Enterprise Standard: MNC Enterprise Timezone SLA, Globalization & Multi-Brand Architecture
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Scheduling & Time Management (Module 19)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS scheduled_tasks (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    cron_expression VARCHAR(64) NOT NULL,
    target_service VARCHAR(128) NOT NULL,
    action VARCHAR(128) NOT NULL,
    payload JSONB DEFAULT '{}'::jsonb,
    timezone VARCHAR(64) NOT NULL DEFAULT 'UTC',
    is_active BOOLEAN NOT NULL DEFAULT true,
    last_run_at TIMESTAMPTZ,
    next_run_at TIMESTAMPTZ,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_scheduled_tasks_tenant ON scheduled_tasks(tenant_id, is_active);

CREATE TABLE IF NOT EXISTS scheduled_task_executions (
    id VARCHAR(64) PRIMARY KEY,
    task_id VARCHAR(64) NOT NULL REFERENCES scheduled_tasks(id) ON DELETE CASCADE,
    status VARCHAR(32) NOT NULL, -- success, failure
    duration_ms INT NOT NULL,
    output TEXT,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    executed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_task_executions ON scheduled_task_executions(tenant_id, task_id, executed_at DESC);

CREATE TABLE IF NOT EXISTS business_calendars (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    business_days INT[] NOT NULL DEFAULT '{1,2,3,4,5}', -- 1=Mon .. 5=Fri
    start_time VARCHAR(8) NOT NULL DEFAULT '09:00',
    end_time VARCHAR(8) NOT NULL DEFAULT '17:00',
    holidays TEXT[] DEFAULT '{}',
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_business_calendars_tenant UNIQUE (tenant_id)
);

-- ----------------------------------------------------------------------------
-- 2. Localization, Internationalization & Currency (Module 20)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS locales (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(32) NOT NULL, -- e.g. 'en-US', 'ar-SA', 'de-DE'
    name VARCHAR(128) NOT NULL,
    is_rtl BOOLEAN NOT NULL DEFAULT false,
    currency_code VARCHAR(8) NOT NULL,
    date_format VARCHAR(32) NOT NULL DEFAULT 'YYYY-MM-DD',
    number_format JSONB DEFAULT '{"decimalSeparator":".","groupSeparator":","}'::jsonb,
    is_default BOOLEAN NOT NULL DEFAULT false,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    CONSTRAINT uq_locales_tenant_code UNIQUE (tenant_id, code)
);

CREATE TABLE IF NOT EXISTS translation_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    namespace VARCHAR(64) NOT NULL, -- e.g. 'common', 'auth', 'billing'
    key VARCHAR(128) NOT NULL,
    locale_code VARCHAR(32) NOT NULL,
    translated_text TEXT NOT NULL,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    CONSTRAINT uq_translations UNIQUE (tenant_id, namespace, key, locale_code)
);

CREATE INDEX IF NOT EXISTS idx_translations_lookup ON translation_entries(tenant_id, namespace, key);

CREATE TABLE IF NOT EXISTS currency_definitions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(8) NOT NULL, -- e.g. 'USD', 'EUR', 'GBP'
    name VARCHAR(64) NOT NULL,
    symbol VARCHAR(8) NOT NULL,
    decimal_places INT NOT NULL DEFAULT 2,
    rate_to_base NUMERIC(14, 6) NOT NULL DEFAULT 1.0,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    CONSTRAINT uq_currencies_tenant_code UNIQUE (tenant_id, code)
);

-- ----------------------------------------------------------------------------
-- 3. Theme, Branding & White-Labeling (Module 21)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tenant_brand_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    theme_tokens JSONB NOT NULL,
    branding_assets JSONB NOT NULL,
    custom_css TEXT,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_brand_configs_tenant UNIQUE (tenant_id)
);
