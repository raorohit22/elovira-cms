-- Migration: 063_his_purchase_management.sql
-- Module 39: Healthcare Purchase Management & Requisitions
-- Requisitions (Indents), Purchase Orders, Multi-Tier Financial Approvals & Fulfillment

CREATE TABLE IF NOT EXISTS his_purchase_indents (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  indent_number VARCHAR(64) NOT NULL,
  department_id VARCHAR(64) NOT NULL,
  requested_by VARCHAR(64) NOT NULL,
  urgency VARCHAR(32) NOT NULL,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  estimated_total_amount NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
  status VARCHAR(32) NOT NULL DEFAULT 'SUBMITTED',
  approved_by VARCHAR(64),
  approved_at TIMESTAMPTZ,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_purchase_indent_num UNIQUE (tenant_id, indent_number)
);

CREATE TABLE IF NOT EXISTS his_purchase_orders (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  po_number VARCHAR(64) NOT NULL,
  supplier_id VARCHAR(64) NOT NULL REFERENCES his_healthcare_suppliers(id),
  indent_id VARCHAR(64) REFERENCES his_purchase_indents(id),
  delivery_location VARCHAR(255) NOT NULL,
  delivery_deadline DATE NOT NULL,
  requires_cold_chain BOOLEAN NOT NULL DEFAULT false,
  payment_terms VARCHAR(64) NOT NULL DEFAULT 'NET_30',
  lines JSONB NOT NULL DEFAULT '[]'::jsonb,
  gross_amount NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
  tax_amount NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
  net_amount NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
  required_approval_tier VARCHAR(32) NOT NULL DEFAULT 'TIER_1_HOD',
  status VARCHAR(32) NOT NULL DEFAULT 'PENDING_APPROVAL',
  approved_by VARCHAR(64),
  approved_at TIMESTAMPTZ,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_po_number UNIQUE (tenant_id, po_number)
);

CREATE TABLE IF NOT EXISTS his_po_approval_logs (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  purchase_order_id VARCHAR(64) NOT NULL REFERENCES his_purchase_orders(id) ON DELETE CASCADE,
  approval_tier VARCHAR(32) NOT NULL,
  approver_id VARCHAR(64) NOT NULL,
  approver_role VARCHAR(64) NOT NULL,
  status VARCHAR(32) NOT NULL,
  comments TEXT,
  approved_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RLS Enforcement
ALTER TABLE his_purchase_indents ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_purchase_indents FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_purchase_indents
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_purchase_orders FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_purchase_orders
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_po_approval_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_po_approval_logs FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_po_approval_logs
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
