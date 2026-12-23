-- ============================================================================
-- Migration 016: Wave 5 Fleet Assets, Telematics & Storefront Commerce
-- Modules: Fleet & Asset Maintenance, Real-Time Telematics, Storefront Commerce
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Maintenance: Fixed Assets & Vehicles
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ast_assets (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    asset_code VARCHAR(128) NOT NULL,
    asset_name VARCHAR(255) NOT NULL,
    category VARCHAR(32) NOT NULL,
    vehicle_id VARCHAR(64),
    purchase_date DATE NOT NULL,
    purchase_cost NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    current_value NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    salvage_value NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    useful_life_months INTEGER NOT NULL DEFAULT 36,
    depreciation_method VARCHAR(32) NOT NULL DEFAULT 'STRAIGHT_LINE',
    current_odometer_km NUMERIC(15, 2),
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_ast_asset_code UNIQUE (tenant_id, asset_code)
);

CREATE INDEX IF NOT EXISTS idx_ast_assets_tenant ON ast_assets(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ast_assets_category ON ast_assets(tenant_id, category);

-- ----------------------------------------------------------------------------
-- 2. Maintenance: Preventative Maintenance Schedules
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ast_maintenance_schedules (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    asset_id VARCHAR(64) NOT NULL REFERENCES ast_assets(id) ON DELETE CASCADE,
    task_name VARCHAR(255) NOT NULL,
    interval_days INTEGER,
    interval_km NUMERIC(15, 2),
    last_performed_date DATE,
    last_performed_km NUMERIC(15, 2),
    next_due_date DATE,
    next_due_km NUMERIC(15, 2),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ast_schedules_asset ON ast_maintenance_schedules(asset_id);

-- ----------------------------------------------------------------------------
-- 3. Maintenance: Work Orders & Parts Consumption
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ast_work_orders (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    work_order_number VARCHAR(128) NOT NULL,
    asset_id VARCHAR(64) NOT NULL REFERENCES ast_assets(id),
    schedule_id VARCHAR(64) REFERENCES ast_maintenance_schedules(id),
    description TEXT NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'OPEN',
    labor_cost NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    parts_cost NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    total_cost NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    parts_used JSONB NOT NULL DEFAULT '[]',
    odometer_reading_km NUMERIC(15, 2),
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_ast_wo_num UNIQUE (tenant_id, work_order_number)
);

CREATE INDEX IF NOT EXISTS idx_ast_wo_tenant ON ast_work_orders(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ast_wo_status ON ast_work_orders(tenant_id, status);

-- ----------------------------------------------------------------------------
-- 4. Maintenance: Inspections & Checklists
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ast_inspections (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    asset_id VARCHAR(64) NOT NULL REFERENCES ast_assets(id),
    inspector_id VARCHAR(64) NOT NULL,
    odometer_km NUMERIC(15, 2) NOT NULL,
    checklist JSONB NOT NULL DEFAULT '[]',
    all_passed BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ast_inspections_asset ON ast_inspections(asset_id);

-- ----------------------------------------------------------------------------
-- 5. Telematics: High-Frequency GPS Pings
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tel_pings (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    vehicle_id VARCHAR(64) NOT NULL,
    driver_id VARCHAR(64),
    latitude NUMERIC(10, 6) NOT NULL,
    longitude NUMERIC(10, 6) NOT NULL,
    speed_kmh NUMERIC(6, 2) NOT NULL DEFAULT 0.00,
    heading_degrees NUMERIC(6, 2) NOT NULL DEFAULT 0.00,
    altitude_meters NUMERIC(8, 2),
    odometer_km NUMERIC(15, 2),
    fuel_percent NUMERIC(5, 2),
    engine_status VARCHAR(32) NOT NULL DEFAULT 'MOVING',
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tel_pings_vehicle ON tel_pings(vehicle_id, recorded_at);
CREATE INDEX IF NOT EXISTS idx_tel_pings_tenant ON tel_pings(tenant_id);

-- ----------------------------------------------------------------------------
-- 6. Telematics: Geofence Boundaries
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tel_geofences (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    name VARCHAR(255) NOT NULL,
    center_lat NUMERIC(10, 6) NOT NULL,
    center_lng NUMERIC(10, 6) NOT NULL,
    radius_meters NUMERIC(10, 2) NOT NULL,
    alert_on_exit BOOLEAN NOT NULL DEFAULT TRUE,
    alert_on_enter BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tel_geofences_tenant ON tel_geofences(tenant_id);

-- ----------------------------------------------------------------------------
-- 7. Telematics: Real-Time Alerts & Safety Breaches
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tel_alerts (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    vehicle_id VARCHAR(64) NOT NULL,
    alert_type VARCHAR(64) NOT NULL,
    severity VARCHAR(32) NOT NULL,
    details TEXT NOT NULL,
    latitude NUMERIC(10, 6) NOT NULL,
    longitude NUMERIC(10, 6) NOT NULL,
    acknowledged BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tel_alerts_vehicle ON tel_alerts(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_tel_alerts_tenant ON tel_alerts(tenant_id, acknowledged);

-- ----------------------------------------------------------------------------
-- 8. Storefront: Digital Channels & Stores
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS str_stores (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    store_code VARCHAR(128) NOT NULL,
    store_name VARCHAR(255) NOT NULL,
    currency VARCHAR(16) NOT NULL DEFAULT 'USD',
    warehouse_id VARCHAR(64),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_str_store_code UNIQUE (tenant_id, store_code)
);

CREATE INDEX IF NOT EXISTS idx_str_stores_tenant ON str_stores(tenant_id);

-- ----------------------------------------------------------------------------
-- 9. Storefront: Shopping Carts
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS str_carts (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    store_id VARCHAR(64) NOT NULL REFERENCES str_stores(id),
    customer_id VARCHAR(64),
    currency VARCHAR(16) NOT NULL DEFAULT 'USD',
    items JSONB NOT NULL DEFAULT '[]',
    subtotal NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    tax_total NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    grand_total NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_str_carts_tenant ON str_carts(tenant_id, status);

-- ----------------------------------------------------------------------------
-- 10. Storefront: Checkout Sessions
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS str_checkout_sessions (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    cart_id VARCHAR(64) NOT NULL REFERENCES str_carts(id),
    customer_id VARCHAR(64) NOT NULL,
    store_id VARCHAR(64) NOT NULL REFERENCES str_stores(id),
    delivery_address TEXT NOT NULL,
    payment_method VARCHAR(32) NOT NULL DEFAULT 'CREDIT_CARD',
    amount NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    sales_order_id VARCHAR(64),
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_str_checkout_tenant ON str_checkout_sessions(tenant_id, status);

-- ----------------------------------------------------------------------------
-- Row-Level Security (RLS) Enforcement
-- ----------------------------------------------------------------------------
ALTER TABLE ast_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE ast_assets FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS ast_assets_tenant_isolation ON ast_assets;
CREATE POLICY ast_assets_tenant_isolation ON ast_assets
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE ast_maintenance_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE ast_maintenance_schedules FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS ast_maintenance_schedules_tenant_isolation ON ast_maintenance_schedules;
CREATE POLICY ast_maintenance_schedules_tenant_isolation ON ast_maintenance_schedules
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE ast_work_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE ast_work_orders FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS ast_work_orders_tenant_isolation ON ast_work_orders;
CREATE POLICY ast_work_orders_tenant_isolation ON ast_work_orders
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE ast_inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE ast_inspections FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS ast_inspections_tenant_isolation ON ast_inspections;
CREATE POLICY ast_inspections_tenant_isolation ON ast_inspections
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE tel_pings ENABLE ROW LEVEL SECURITY;
ALTER TABLE tel_pings FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tel_pings_tenant_isolation ON tel_pings;
CREATE POLICY tel_pings_tenant_isolation ON tel_pings
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE tel_geofences ENABLE ROW LEVEL SECURITY;
ALTER TABLE tel_geofences FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tel_geofences_tenant_isolation ON tel_geofences;
CREATE POLICY tel_geofences_tenant_isolation ON tel_geofences
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE tel_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE tel_alerts FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tel_alerts_tenant_isolation ON tel_alerts;
CREATE POLICY tel_alerts_tenant_isolation ON tel_alerts
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE str_stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE str_stores FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS str_stores_tenant_isolation ON str_stores;
CREATE POLICY str_stores_tenant_isolation ON str_stores
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE str_carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE str_carts FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS str_carts_tenant_isolation ON str_carts;
CREATE POLICY str_carts_tenant_isolation ON str_carts
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE str_checkout_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE str_checkout_sessions FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS str_checkout_sessions_tenant_isolation ON str_checkout_sessions;
CREATE POLICY str_checkout_sessions_tenant_isolation ON str_checkout_sessions
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));
