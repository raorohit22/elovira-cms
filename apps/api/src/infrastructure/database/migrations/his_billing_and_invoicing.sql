-- ============================================================================
-- Migration 049: Enterprise Hospital Information System (HIS) Billing & Invoicing
-- ============================================================================
-- Relational Schema for Module 25: Billing & Invoicing
-- Supporting Invoices, Line Items, Split Multi-Method Payments, Discounts, and Taxes
-- Guaranteed Security: 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY
-- ============================================================================

CREATE TABLE IF NOT EXISTS his_hospital_invoices (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL,
  invoice_number VARCHAR(64) NOT NULL UNIQUE,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_mrn VARCHAR(64) NOT NULL,
  patient_phone VARCHAR(64) NOT NULL,
  encounter_id VARCHAR(64),
  invoice_type VARCHAR(32) NOT NULL DEFAULT 'OPD_CONSULTATION',
  subtotal_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  discount_total NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  tax_total NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  grand_total_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  paid_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  balance_outstanding NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  payment_status VARCHAR(32) NOT NULL DEFAULT 'UNPAID',
  line_items_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  payments_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  due_date DATE NOT NULL,
  settled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_hospital_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_hospital_invoices FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_hospital_invoices
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_inv_tenant ON his_hospital_invoices(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_inv_patient ON his_hospital_invoices(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_his_inv_number ON his_hospital_invoices(tenant_id, invoice_number);
CREATE INDEX IF NOT EXISTS idx_his_inv_status ON his_hospital_invoices(tenant_id, payment_status);
CREATE INDEX IF NOT EXISTS idx_his_inv_type ON his_hospital_invoices(tenant_id, invoice_type);
