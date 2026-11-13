-- ============================================================================
-- Migration 021: Subscriptions, Recurring Billing & Dunning Management
-- ============================================================================
-- Upstream Reference: Frappe Subscription Engine & Stripe Billing Specification
-- Tables Created:
--   1. subscription_plans
--   2. subscriptions
--   3. subscription_invoices
-- ============================================================================

CREATE TABLE IF NOT EXISTS subscription_plans (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    plan_code VARCHAR(64) NOT NULL,
    name VARCHAR(128) NOT NULL,
    description TEXT,
    billing_interval VARCHAR(32) NOT NULL DEFAULT 'MONTHLY' CHECK (billing_interval IN ('DAILY', 'WEEKLY', 'MONTHLY', 'ANNUAL')),
    interval_count INT NOT NULL DEFAULT 1 CHECK (interval_count >= 1),
    currency VARCHAR(10) NOT NULL DEFAULT 'USD',
    amount NUMERIC(15, 4) NOT NULL DEFAULT 0 CHECK (amount >= 0),
    trial_period_days INT NOT NULL DEFAULT 0 CHECK (trial_period_days >= 0),
    grace_period_days INT NOT NULL DEFAULT 3 CHECK (grace_period_days >= 0),
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'ARCHIVED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_sub_plan_code UNIQUE (tenant_id, plan_code)
);

CREATE INDEX IF NOT EXISTS idx_sub_plans_tenant ON subscription_plans (tenant_id, status);

CREATE TABLE IF NOT EXISTS subscriptions (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    customer_id VARCHAR(64) NOT NULL,
    plan_id VARCHAR(64) NOT NULL REFERENCES subscription_plans(id) ON DELETE RESTRICT,
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('TRIALING', 'ACTIVE', 'PAST_DUE', 'CANCELED', 'UNPAID', 'PAUSED')),
    current_period_start TIMESTAMPTZ NOT NULL,
    current_period_end TIMESTAMPTZ NOT NULL,
    trial_start TIMESTAMPTZ,
    trial_end TIMESTAMPTZ,
    cancel_at_period_end BOOLEAN NOT NULL DEFAULT FALSE,
    canceled_at TIMESTAMPTZ,
    paused_at TIMESTAMPTZ,
    resume_at TIMESTAMPTZ,
    quantity INT NOT NULL DEFAULT 1 CHECK (quantity >= 1),
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_subs_tenant_customer ON subscriptions (tenant_id, customer_id);
CREATE INDEX IF NOT EXISTS idx_subs_tenant_status_period ON subscriptions (tenant_id, status, current_period_end);

CREATE TABLE IF NOT EXISTS subscription_invoices (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    subscription_id VARCHAR(64) NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
    customer_id VARCHAR(64) NOT NULL,
    invoice_number VARCHAR(64) NOT NULL,
    period_start TIMESTAMPTZ NOT NULL,
    period_end TIMESTAMPTZ NOT NULL,
    subtotal NUMERIC(15, 4) NOT NULL DEFAULT 0,
    tax_amount NUMERIC(15, 4) NOT NULL DEFAULT 0,
    total_amount NUMERIC(15, 4) NOT NULL DEFAULT 0,
    currency VARCHAR(10) NOT NULL DEFAULT 'USD',
    status VARCHAR(32) NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'PAID', 'FAILED', 'VOID')),
    attempt_count INT NOT NULL DEFAULT 0,
    next_retry_at TIMESTAMPTZ,
    paid_at TIMESTAMPTZ,
    failure_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_sub_invoice_num UNIQUE (tenant_id, invoice_number)
);

CREATE INDEX IF NOT EXISTS idx_sub_invoices_sub ON subscription_invoices (tenant_id, subscription_id);
CREATE INDEX IF NOT EXISTS idx_sub_invoices_status ON subscription_invoices (tenant_id, status);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_plans FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS subscription_plans_tenant_isolation ON subscription_plans;
CREATE POLICY subscription_plans_tenant_isolation ON subscription_plans
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS subscriptions_tenant_isolation ON subscriptions;
CREATE POLICY subscriptions_tenant_isolation ON subscriptions
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE subscription_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_invoices FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS subscription_invoices_tenant_isolation ON subscription_invoices;
CREATE POLICY subscription_invoices_tenant_isolation ON subscription_invoices
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));
