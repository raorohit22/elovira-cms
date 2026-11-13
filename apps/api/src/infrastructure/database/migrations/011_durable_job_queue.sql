-- ============================================================================
-- Migration: 011_durable_job_queue.sql
-- Description: Durable Distributed Job Queue & Dead-Letter Queue (DLQ) (Gate 7)
-- Enterprise Standard: High-Throughput Async Processing & At-Least-Once Delivery
-- ============================================================================

CREATE TABLE IF NOT EXISTS queued_jobs (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    queue_name VARCHAR(64) NOT NULL DEFAULT 'default',
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    actor_id VARCHAR(64) NOT NULL DEFAULT 'system',
    correlation_id VARCHAR(64),
    data JSONB NOT NULL DEFAULT '{}'::jsonb,
    options JSONB NOT NULL DEFAULT '{}'::jsonb,
    priority INT NOT NULL DEFAULT 5,
    status VARCHAR(32) NOT NULL DEFAULT 'pending', -- pending, processing, completed, failed
    attempts_made INT NOT NULL DEFAULT 0,
    max_attempts INT NOT NULL DEFAULT 3,
    run_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    locked_at TIMESTAMPTZ,
    locked_by VARCHAR(128),
    processed_at TIMESTAMPTZ,
    failed_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_queued_jobs_claim ON queued_jobs(queue_name, status, run_at, priority);
CREATE INDEX IF NOT EXISTS idx_queued_jobs_tenant ON queued_jobs(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_queued_jobs_dlq ON queued_jobs(queue_name, status, updated_at DESC) WHERE status = 'failed';

-- Row-Level Security
ALTER TABLE queued_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE queued_jobs FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_policy ON queued_jobs;
CREATE POLICY tenant_isolation_policy ON queued_jobs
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
