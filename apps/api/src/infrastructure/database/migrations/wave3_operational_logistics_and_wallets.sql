-- ============================================================================
-- Migration: 014_wave3_operational_logistics_and_wallets.sql
-- Description: Wave 3 Operational Logistics, WMS 3D Bins, Fleet Dispatch & Wallets
-- Enterprise Standard: Strict Multi-Tenant Row-Level Security (RLS) Isolation
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. 3D Warehouse Fulfillment (WMS) Schemas
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS wms_facilities (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    facility_code VARCHAR(64) NOT NULL,
    facility_name VARCHAR(128) NOT NULL,
    address TEXT,
    latitude NUMERIC(10, 6),
    longitude NUMERIC(10, 6),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_wms_facilities_tenant_code UNIQUE (tenant_id, facility_code)
);
CREATE INDEX IF NOT EXISTS idx_wms_facilities_tenant ON wms_facilities (tenant_id);

CREATE TABLE IF NOT EXISTS wms_bins (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    rack_id VARCHAR(64) NOT NULL,
    bin_code VARCHAR(64) NOT NULL,
    x_coord NUMERIC(8, 2) NOT NULL,
    y_coord NUMERIC(8, 2) NOT NULL,
    z_coord NUMERIC(8, 2) NOT NULL,
    max_weight_kg NUMERIC(12, 3) NOT NULL CHECK (max_weight_kg > 0),
    max_volume_m3 NUMERIC(12, 4) NOT NULL CHECK (max_volume_m3 > 0),
    current_weight_kg NUMERIC(12, 3) DEFAULT 0,
    current_volume_m3 NUMERIC(12, 4) DEFAULT 0,
    is_damaged BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_wms_bins_tenant_code UNIQUE (tenant_id, bin_code)
);
CREATE INDEX IF NOT EXISTS idx_wms_bins_tenant_coords ON wms_bins (tenant_id, x_coord, y_coord, z_coord);

CREATE TABLE IF NOT EXISTS wms_inventory_reservations (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    bin_id VARCHAR(64) NOT NULL,
    item_id VARCHAR(64) NOT NULL,
    reserved_qty NUMERIC(18, 4) NOT NULL,
    order_id VARCHAR(64) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    status VARCHAR(32) DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_wms_res_tenant_bin ON wms_inventory_reservations (tenant_id, bin_id, status);

-- ----------------------------------------------------------------------------
-- 2. Transportation & Fleet Dispatch (TMS) Schemas
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS tms_vehicles (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    plate_number VARCHAR(32) NOT NULL,
    vehicle_type VARCHAR(64) NOT NULL,
    max_payload_kg NUMERIC(12, 2) NOT NULL,
    max_cubic_m NUMERIC(12, 2) NOT NULL,
    status VARCHAR(32) DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_tms_vehicles_tenant_plate UNIQUE (tenant_id, plate_number)
);
CREATE INDEX IF NOT EXISTS idx_tms_vehicles_tenant ON tms_vehicles (tenant_id);

CREATE TABLE IF NOT EXISTS tms_drivers (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    driver_name VARCHAR(128) NOT NULL,
    license_number VARCHAR(64) NOT NULL,
    phone VARCHAR(32) NOT NULL,
    status VARCHAR(32) DEFAULT 'AVAILABLE',
    current_lat NUMERIC(10, 6),
    current_lon NUMERIC(10, 6),
    last_ping_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_tms_drivers_tenant_license UNIQUE (tenant_id, license_number)
);
CREATE INDEX IF NOT EXISTS idx_tms_drivers_tenant_status ON tms_drivers (tenant_id, status);

CREATE TABLE IF NOT EXISTS tms_transport_orders (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    tracking_number VARCHAR(128) NOT NULL,
    driver_id VARCHAR(64),
    vehicle_id VARCHAR(64),
    status VARCHAR(32) DEFAULT 'CREATED',
    scheduled_pickup_at TIMESTAMPTZ NOT NULL,
    origin_reference_id VARCHAR(128),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_tms_orders_tenant_tracking UNIQUE (tenant_id, tracking_number)
);
CREATE INDEX IF NOT EXISTS idx_tms_orders_tenant_driver ON tms_transport_orders (tenant_id, driver_id, status);

CREATE TABLE IF NOT EXISTS tms_waypoints (
    id VARCHAR(64) PRIMARY KEY,
    transport_order_id VARCHAR(64) NOT NULL,
    sequence_index INT NOT NULL,
    waypoint_type VARCHAR(32) NOT NULL,
    location_name VARCHAR(128) NOT NULL,
    latitude NUMERIC(10, 6) NOT NULL,
    longitude NUMERIC(10, 6) NOT NULL,
    status VARCHAR(32) DEFAULT 'PENDING',
    actual_arrival_time TIMESTAMPTZ,
    actual_departure_time TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_tms_waypoints_order ON tms_waypoints (transport_order_id, sequence_index);

CREATE TABLE IF NOT EXISTS tms_proof_of_deliveries (
    id VARCHAR(64) PRIMARY KEY,
    waypoint_id VARCHAR(64) NOT NULL,
    recipient_name VARCHAR(128) NOT NULL,
    signature_url TEXT NOT NULL,
    photo_url TEXT,
    verified_lat NUMERIC(10, 6) NOT NULL,
    verified_lon NUMERIC(10, 6) NOT NULL,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_tms_pod_waypoint ON tms_proof_of_deliveries (waypoint_id);

-- ----------------------------------------------------------------------------
-- 3. Digital Wallets & Micropayments Schemas
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS wal_wallets (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    owner_type VARCHAR(32) NOT NULL,
    owner_id VARCHAR(64) NOT NULL,
    currency VARCHAR(16) DEFAULT 'USD',
    balance NUMERIC(18, 4) DEFAULT 0,
    escrow_balance NUMERIC(18, 4) DEFAULT 0,
    status VARCHAR(32) DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_wal_wallets_tenant_owner UNIQUE (tenant_id, owner_type, owner_id)
);
CREATE INDEX IF NOT EXISTS idx_wal_wallets_tenant ON wal_wallets (tenant_id);

CREATE TABLE IF NOT EXISTS wal_wallet_transactions (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    wallet_id VARCHAR(64) NOT NULL,
    transaction_type VARCHAR(32) NOT NULL,
    amount NUMERIC(18, 4) NOT NULL,
    running_balance NUMERIC(18, 4) NOT NULL,
    reference_type VARCHAR(64) NOT NULL,
    reference_id VARCHAR(128) NOT NULL,
    idempotency_key VARCHAR(128) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_wal_tx_tenant_idem UNIQUE (tenant_id, idempotency_key)
);
CREATE INDEX IF NOT EXISTS idx_wal_tx_tenant_wallet ON wal_wallet_transactions (tenant_id, wallet_id, created_at);

CREATE TABLE IF NOT EXISTS wal_payout_requests (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    wallet_id VARCHAR(64) NOT NULL,
    amount NUMERIC(18, 4) NOT NULL CHECK (amount > 0),
    destination_bank_code VARCHAR(64) NOT NULL,
    destination_account VARCHAR(128) NOT NULL,
    status VARCHAR(32) DEFAULT 'APPROVED',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_wal_payout_tenant ON wal_payout_requests (tenant_id, wallet_id);

-- ----------------------------------------------------------------------------
-- 4. Multi-Tenant Row-Level Security (RLS) Policies
-- ----------------------------------------------------------------------------

DO $$
DECLARE
    tbl text;
    wave3_tables text[] := ARRAY[
        'wms_facilities',
        'wms_bins',
        'wms_inventory_reservations',
        'tms_vehicles',
        'tms_drivers',
        'tms_transport_orders',
        'wal_wallets',
        'wal_wallet_transactions',
        'wal_payout_requests'
    ];
BEGIN
    FOREACH tbl IN ARRAY wave3_tables
    LOOP
        EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
        EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY;', tbl);
        EXECUTE format('DROP POLICY IF EXISTS tenant_isolation_policy ON %I;', tbl);
        EXECUTE format(
            'CREATE POLICY tenant_isolation_policy ON %I ' ||
            'FOR ALL ' ||
            'USING (tenant_id = NULLIF(current_setting(''app.current_tenant_id'', true), '''')) ' ||
            'WITH CHECK (tenant_id = NULLIF(current_setting(''app.current_tenant_id'', true), ''''));',
            tbl
        );
    END LOOP;
END $$;
