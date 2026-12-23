-- ============================================================================
-- Migration 022: Child Tables Tenant Isolation and Row Level Security (RLS)
-- ============================================================================
-- Remediates Tenant Isolation Security Gap on Child Tables:
--   1. acc_journal_entry_lines (child of acc_journal_entries)
--   2. tms_waypoints (child of tms_transport_orders)
--   3. tms_proof_of_deliveries (child of tms_waypoints -> tms_transport_orders)
--
-- Actions:
--   - Add tenant_id VARCHAR(64) column to each table
--   - Safely backfill tenant_id from parent tables for existing records
--   - Enforce NOT NULL constraint
--   - Create performance indexes on tenant_id
--   - Enable and FORCE Row Level Security (RLS)
--   - Define permissive tenant_isolation_policy for SELECT, INSERT, UPDATE, DELETE
-- ============================================================================

-- 1. acc_journal_entry_lines
ALTER TABLE acc_journal_entry_lines ADD COLUMN IF NOT EXISTS tenant_id VARCHAR(64);

-- Safely backfill tenant_id from parent acc_journal_entries
UPDATE acc_journal_entry_lines l
SET tenant_id = j.tenant_id
FROM acc_journal_entries j
WHERE l.journal_entry_id = j.id AND l.tenant_id IS NULL;

-- Enforce NOT NULL constraint
ALTER TABLE acc_journal_entry_lines ALTER COLUMN tenant_id SET NOT NULL;

-- Create indexes for high-throughput tenant query isolation
CREATE INDEX IF NOT EXISTS idx_acc_journal_entry_lines_tenant ON acc_journal_entry_lines (tenant_id);
CREATE INDEX IF NOT EXISTS idx_acc_journal_entry_lines_je_tenant ON acc_journal_entry_lines (tenant_id, journal_entry_id);

-- Enable & FORCE Row Level Security
ALTER TABLE acc_journal_entry_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE acc_journal_entry_lines FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_policy ON acc_journal_entry_lines;
CREATE POLICY tenant_isolation_policy ON acc_journal_entry_lines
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


-- 2. tms_waypoints
ALTER TABLE tms_waypoints ADD COLUMN IF NOT EXISTS tenant_id VARCHAR(64);

-- Safely backfill tenant_id from parent tms_transport_orders
UPDATE tms_waypoints w
SET tenant_id = t.tenant_id
FROM tms_transport_orders t
WHERE w.transport_order_id = t.id AND w.tenant_id IS NULL;

-- Enforce NOT NULL constraint
ALTER TABLE tms_waypoints ALTER COLUMN tenant_id SET NOT NULL;

-- Create indexes for high-throughput tenant query isolation
CREATE INDEX IF NOT EXISTS idx_tms_waypoints_tenant ON tms_waypoints (tenant_id);
CREATE INDEX IF NOT EXISTS idx_tms_waypoints_order_tenant ON tms_waypoints (tenant_id, transport_order_id);

-- Enable & FORCE Row Level Security
ALTER TABLE tms_waypoints ENABLE ROW LEVEL SECURITY;
ALTER TABLE tms_waypoints FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_policy ON tms_waypoints;
CREATE POLICY tenant_isolation_policy ON tms_waypoints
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


-- 3. tms_proof_of_deliveries
ALTER TABLE tms_proof_of_deliveries ADD COLUMN IF NOT EXISTS tenant_id VARCHAR(64);

-- Safely backfill tenant_id from parent tms_waypoints (and transitively tms_transport_orders)
UPDATE tms_proof_of_deliveries p
SET tenant_id = w.tenant_id
FROM tms_waypoints w
WHERE p.waypoint_id = w.id AND p.tenant_id IS NULL;

-- Enforce NOT NULL constraint
ALTER TABLE tms_proof_of_deliveries ALTER COLUMN tenant_id SET NOT NULL;

-- Create indexes for high-throughput tenant query isolation
CREATE INDEX IF NOT EXISTS idx_tms_proof_of_deliveries_tenant ON tms_proof_of_deliveries (tenant_id);
CREATE INDEX IF NOT EXISTS idx_tms_proof_of_deliveries_wp_tenant ON tms_proof_of_deliveries (tenant_id, waypoint_id);

-- Enable & FORCE Row Level Security
ALTER TABLE tms_proof_of_deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE tms_proof_of_deliveries FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_policy ON tms_proof_of_deliveries;
CREATE POLICY tenant_isolation_policy ON tms_proof_of_deliveries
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
